package httpapi

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"strconv"
	"strings"
	"time"

	"clubflow/server/internal/auth"
	"clubflow/server/internal/domain"
	"clubflow/server/internal/service"
	"github.com/go-chi/chi/v5"
)

type ReadinessChecker interface {
	Ping(context.Context) error
}

type Handler struct {
	Svc                *service.Service
	Tokens             *auth.TokenManager
	DB                 ReadinessChecker
	Registration       *service.Registration
	RegistrationOrigin string
}

func MountRoutes(r chi.Router, h *Handler, corsOrigin string) {
	r.Use(RecoverMiddleware)
	r.Use(CORSMiddleware(corsOrigin))

	r.NotFound(func(w http.ResponseWriter, r *http.Request) {
		WriteError(w, domain.NewNotFound("Endpoint not found."))
	})
	r.MethodNotAllowed(func(w http.ResponseWriter, r *http.Request) {
		WriteError(w, &domain.AppError{
			Status:  http.StatusMethodNotAllowed,
			Code:    "METHOD_NOT_ALLOWED",
			Message: "HTTP method not allowed for this endpoint.",
			Fields:  map[string]string{},
			Details: map[string]any{},
		})
	})

	r.Get("/api/ready", h.handleReady)
	r.Post("/api/auth/login", h.handleLogin)
	h.mountRegistration(r)
	r.Get("/api/campaigns/published", h.handleGetPublishedCampaign)

	if h.Svc == nil || h.Tokens == nil {
		return
	}

	// Executive campaign & setup routes
	r.Group(func(r chi.Router) {
		r.Use(RequireAuth(h.Tokens, "executive"))
		r.Post("/api/campaigns", h.handleCreateCampaign)
		r.Get("/api/campaigns/{id}", h.handleGetCampaign)
		r.Put("/api/campaigns/{id}", h.handleUpdateCampaign)
		r.Post("/api/campaigns/{id}/publish", h.handlePublishCampaign)
		r.Post("/api/campaigns/{id}/demo/close-applications", h.handleDemoCloseApplications)
		r.Post("/api/campaigns/{id}/demo/complete-interviews", h.handleDemoCompleteInterviews)
		r.Get("/api/campaigns/{id}/interview-setup", h.handleGetInterviewSetup)
		r.Put("/api/campaigns/{id}/interview-setup", h.handlePutInterviewSetup)
		r.Get("/api/campaigns/{id}/applications", h.handleListCampaignApplications)
		r.Get("/api/campaigns/{id}/applications.csv", h.handleExportApplicationsCSV)
		r.Get("/api/applications/{id}", h.handleGetApplicationDetail)
		r.Put("/api/applications/{id}/screening-note", h.handleUpdateScreeningNote)
		r.Patch("/api/applications/{id}/screening", h.handleUpdateScreeningDecision)
		r.Post("/api/campaigns/{id}/schedule/generate", h.handleGenerateSchedule)
		r.Get("/api/campaigns/{id}/schedule", h.handleGetSchedule)
		r.Patch("/api/schedules/{id}/assignments/{assignmentId}", h.handleEditAssignment)
		r.Post("/api/campaigns/{id}/schedule/save", h.handleSaveSchedule)
		r.Post("/api/campaigns/{id}/schedule/confirm", h.handleConfirmSchedule)
		r.Get("/api/campaigns/{id}/schedule.csv", h.handleExportScheduleCSV)
		r.Get("/api/campaigns/{id}/results", h.handleListCampaignResults)
		r.Patch("/api/applications/{id}/result", h.handleRecordResult)
		r.Post("/api/campaigns/{id}/results/publish", h.handlePublishResult)
	})

	// Executive + Applicant routes
	r.Group(func(r chi.Router) {
		r.Use(RequireAuth(h.Tokens, "executive", "applicant"))
		r.Get("/api/campaigns/{id}/slots", h.handleGetApplicantSlots)
		r.Get("/api/applications/{id}/result", h.handleGetApplicationResult)
	})

	// Applicant-only routes
	r.Group(func(r chi.Router) {
		r.Use(RequireAuth(h.Tokens, "applicant"))
		r.Post("/api/campaigns/{id}/applications", h.handleSubmitApplication)
		r.Get("/api/applications/mine", h.handleListMyApplications)
		r.Get("/api/notifications", h.handleListNotifications)
	})

	// Interviewer-only routes
	r.Group(func(r chi.Router) {
		r.Use(RequireAuth(h.Tokens, "interviewer"))
		r.Get("/api/interviews/mine", h.handleListMyInterviews)
		r.Get("/api/interviews/{id}", h.handleGetInterviewDetail)
		r.Post("/api/interviews/{id}/assessment", h.handleSubmitAssessment)
	})

	// Shared authenticated CV download route
	r.Group(func(r chi.Router) {
		r.Use(RequireAuth(h.Tokens, "executive", "applicant", "interviewer"))
		r.Get("/api/applications/{id}/cv", h.handleReadCV)
	})
}

func (h *Handler) handleReady(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := context.WithTimeout(r.Context(), 2*time.Second)
	defer cancel()
	status, code := "ready", http.StatusOK
	if h.DB == nil || h.DB.Ping(ctx) != nil {
		status, code = "unavailable", http.StatusServiceUnavailable
	}
	WriteJSON(w, code, map[string]string{"status": status})
}

func (h *Handler) handleLogin(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Email    string `json:"email"`
		Password string `json:"password"`
	}
	if err := DecodeStrictJSON(r, &body); err != nil {
		WriteError(w, err)
		return
	}
	res, err := h.Svc.Login(r.Context(), body.Email, body.Password)
	if err != nil {
		WriteError(w, err)
		return
	}
	WriteJSON(w, http.StatusOK, res)
}

func (h *Handler) handleGetPublishedCampaign(w http.ResponseWriter, r *http.Request) {
	c, err := h.Svc.GetPublishedCampaign(r.Context())
	if err != nil {
		WriteError(w, err)
		return
	}
	WriteJSON(w, http.StatusOK, map[string]any{"campaign": c})
}

func (h *Handler) handleCreateCampaign(w http.ResponseWriter, r *http.Request) {
	var body domain.CampaignWriteInput
	if err := DecodeStrictJSON(r, &body); err != nil {
		WriteError(w, err)
		return
	}
	c, err := h.Svc.CreateCampaign(r.Context(), body)
	if err != nil {
		WriteError(w, err)
		return
	}
	WriteJSON(w, http.StatusCreated, map[string]any{"campaign": c})
}

func (h *Handler) handleGetCampaign(w http.ResponseWriter, r *http.Request) {
	c, err := h.Svc.GetCampaign(r.Context(), chi.URLParam(r, "id"))
	if err != nil {
		WriteError(w, err)
		return
	}
	WriteJSON(w, http.StatusOK, map[string]any{"campaign": c})
}

func (h *Handler) handleUpdateCampaign(w http.ResponseWriter, r *http.Request) {
	var body domain.CampaignWriteInput
	if err := DecodeStrictJSON(r, &body); err != nil {
		WriteError(w, err)
		return
	}
	c, err := h.Svc.UpdateCampaign(r.Context(), chi.URLParam(r, "id"), body)
	if err != nil {
		WriteError(w, err)
		return
	}
	WriteJSON(w, http.StatusOK, map[string]any{"campaign": c})
}

func (h *Handler) handlePublishCampaign(w http.ResponseWriter, r *http.Request) {
	c, err := h.Svc.PublishCampaign(r.Context(), chi.URLParam(r, "id"))
	if err != nil {
		WriteError(w, err)
		return
	}
	WriteJSON(w, http.StatusOK, map[string]any{"campaign": c})
}

func (h *Handler) handleDemoCloseApplications(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	today, err := h.Svc.DemoCloseApplications(r.Context(), id)
	if err != nil {
		WriteError(w, err)
		return
	}
	WriteJSON(w, http.StatusOK, map[string]string{"campaignId": id, "today": today})
}

func (h *Handler) handleDemoCompleteInterviews(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	today, err := h.Svc.DemoCompleteInterviews(r.Context(), id)
	if err != nil {
		WriteError(w, err)
		return
	}
	WriteJSON(w, http.StatusOK, map[string]string{"campaignId": id, "today": today})
}

func (h *Handler) handleGetInterviewSetup(w http.ResponseWriter, r *http.Request) {
	res, err := h.Svc.GetInterviewSetup(r.Context(), chi.URLParam(r, "id"))
	if err != nil {
		WriteError(w, err)
		return
	}
	WriteJSON(w, http.StatusOK, res)
}

func (h *Handler) handlePutInterviewSetup(w http.ResponseWriter, r *http.Request) {
	var body domain.SetupDTO
	if err := DecodeStrictJSON(r, &body); err != nil {
		WriteError(w, err)
		return
	}
	res, err := h.Svc.PutInterviewSetup(r.Context(), chi.URLParam(r, "id"), body)
	if err != nil {
		WriteError(w, err)
		return
	}
	WriteJSON(w, http.StatusOK, res)
}

func (h *Handler) handleGetApplicantSlots(w http.ResponseWriter, r *http.Request) {
	u, _ := UserFromContext(r.Context())
	res, err := h.Svc.GetApplicantSlots(r.Context(), chi.URLParam(r, "id"), u.Role)
	if err != nil {
		WriteError(w, err)
		return
	}
	WriteJSON(w, http.StatusOK, res)
}

func (h *Handler) handleSubmitApplication(w http.ResponseWriter, r *http.Request) {
	u, _ := UserFromContext(r.Context())
	r.Body = http.MaxBytesReader(w, r.Body, domain.MaxMultipartBody)
	if err := r.ParseMultipartForm(domain.MaxMultipartBody); err != nil {
		var maxErr *http.MaxBytesError
		if errors.As(err, &maxErr) {
			errTooLarge := domain.NewPayloadTooLarge("CV must be at most 5 MB.")
			errTooLarge.Fields["cv"] = "CV must be at most 5 MB."
			WriteError(w, errTooLarge)
			return
		}
		WriteError(w, domain.NewValidationError("Invalid multipart form upload.", map[string]string{"cv": "Malformed multipart upload."}))
		return
	}
	defer func() {
		if r.MultipartForm != nil {
			_ = r.MultipartForm.RemoveAll()
		}
	}()

	allowedText := map[string]bool{
		"positionId": true, "studentName": true, "studentId": true,
		"studentEmail": true, "statement": true, "slotIds": true,
	}
	fields := map[string]string{}
	for k, vals := range r.MultipartForm.Value {
		if !allowedText[k] {
			fields[k] = "Unknown form field."
		} else if len(vals) != 1 {
			fields[k] = "Field must be provided exactly once."
		}
	}
	for k, fhs := range r.MultipartForm.File {
		if k != "cv" {
			fields[k] = "Unknown file field."
		} else if len(fhs) != 1 {
			fields["cv"] = "Upload exactly one CV file."
		}
	}
	if len(fields) > 0 {
		WriteError(w, domain.NewValidationError("Please correct the highlighted fields.", fields))
		return
	}

	var slotIDs []string
	preFields := map[string]string{}
	rawSlots := strings.TrimSpace(r.FormValue("slotIds"))
	if rawSlots == "" {
		preFields["slotIds"] = "Select at least one available interview slot."
	} else if err := json.Unmarshal([]byte(rawSlots), &slotIDs); err != nil {
		preFields["slotIds"] = "slotIds must be a JSON array of slot IDs."
	}

	var cvBytes []byte
	var cvFilename, cvCT string
	file, fh, err := r.FormFile("cv")
	if err != nil {
		preFields["cv"] = "Upload a PDF CV."
	} else {
		defer file.Close()
		cvFilename = fh.Filename
		cvCT = fh.Header.Get("Content-Type")
		// Read up to MaxCVBytes+1 to detect oversized files cleanly
		cvBytes, err = io.ReadAll(io.LimitReader(file, domain.MaxCVBytes+1))
		if err != nil {
			preFields["cv"] = "Could not read CV upload."
		}
	}

	app, err := h.Svc.SubmitApplication(r.Context(), chi.URLParam(r, "id"), u.ID, u.ResourceID, domain.ApplicationInput{
		PositionID:   strings.TrimSpace(r.FormValue("positionId")),
		StudentName:  r.FormValue("studentName"),
		StudentID:    r.FormValue("studentId"),
		StudentEmail: r.FormValue("studentEmail"),
		Statement:    r.FormValue("statement"),
		SlotIDs:      slotIDs,
		CVFilename:   cvFilename,
		CVContentTyp: cvCT,
		CVBytes:      cvBytes,
	})
	if err != nil {
		var appErr *domain.AppError
		if errors.As(err, &appErr) && appErr.Code == "VALIDATION_ERROR" {
			for k, v := range preFields {
				appErr.Fields[k] = v
			}
		}
		WriteError(w, err)
		return
	}
	if len(preFields) > 0 {
		WriteError(w, domain.NewValidationError("Please correct the highlighted fields.", preFields))
		return
	}
	WriteJSON(w, http.StatusCreated, map[string]any{"application": app})
}

func (h *Handler) handleListMyApplications(w http.ResponseWriter, r *http.Request) {
	u, _ := UserFromContext(r.Context())
	apps, err := h.Svc.ListMyApplications(r.Context(), u.ID)
	if err != nil {
		WriteError(w, err)
		return
	}
	WriteJSON(w, http.StatusOK, map[string]any{"applications": apps})
}

func parseReviewQuery(r *http.Request, allowPaging bool) (service.ReviewListQuery, error) {
	q := service.ReviewListQuery{Page: 1, PageSize: 20, Sort: "submittedDesc"}
	fields := map[string]string{}
	allowed := map[string]bool{"q": true, "status": true, "positionId": true, "sort": true}
	if allowPaging {
		allowed["page"] = true
		allowed["pageSize"] = true
	}
	for k, vals := range r.URL.Query() {
		if !allowed[k] {
			fields[k] = "Unsupported query parameter."
			continue
		}
		if len(vals) > 1 {
			fields[k] = "Parameter must not be repeated."
			continue
		}
		val := strings.TrimSpace(vals[0])
		switch k {
		case "q":
			if len([]rune(val)) > 120 {
				fields["q"] = "Search query must be at most 120 characters."
			}
			q.Q = val
		case "status":
			if val != "" && val != "SUBMITTED" && val != "SHORTLISTED" && val != "REJECTED" {
				fields["status"] = "Choose SUBMITTED, SHORTLISTED, or REJECTED."
			}
			q.Status = val
		case "positionId":
			q.PositionID = val
		case "sort":
			if val != "" && val != "submittedDesc" && val != "submittedAsc" && val != "applicantAsc" && val != "applicantDesc" {
				fields["sort"] = "Choose submittedDesc, submittedAsc, applicantAsc, or applicantDesc."
			} else if val != "" {
				q.Sort = val
			}
		case "page":
			n, err := strconv.Atoi(val)
			if err != nil || n < 1 {
				fields["page"] = "Page must be a positive integer."
			} else {
				q.Page = n
			}
		case "pageSize":
			n, err := strconv.Atoi(val)
			if err != nil || n < 1 || n > 100 {
				fields["pageSize"] = "pageSize must be between 1 and 100."
			} else {
				q.PageSize = n
			}
		}
	}
	if len(fields) > 0 {
		return q, domain.NewValidationError("Please correct the highlighted fields.", fields)
	}
	return q, nil
}

func (h *Handler) handleListCampaignApplications(w http.ResponseWriter, r *http.Request) {
	q, err := parseReviewQuery(r, true)
	if err != nil {
		WriteError(w, err)
		return
	}
	res, err := h.Svc.ListCampaignApplications(r.Context(), chi.URLParam(r, "id"), q)
	if err != nil {
		WriteError(w, err)
		return
	}
	WriteJSON(w, http.StatusOK, res)
}

func (h *Handler) handleExportApplicationsCSV(w http.ResponseWriter, r *http.Request) {
	q, err := parseReviewQuery(r, false)
	if err != nil {
		WriteError(w, err)
		return
	}
	data, err := h.Svc.ExportApplicationsCSV(r.Context(), chi.URLParam(r, "id"), q)
	if err != nil {
		WriteError(w, err)
		return
	}
	w.Header().Set("Content-Type", "text/csv; charset=utf-8")
	w.Header().Set("Content-Disposition", `attachment; filename="application-review.csv"`)
	w.WriteHeader(http.StatusOK)
	_, _ = w.Write(data)
}

func (h *Handler) handleGetApplicationDetail(w http.ResponseWriter, r *http.Request) {
	detail, err := h.Svc.GetApplicationDetail(r.Context(), chi.URLParam(r, "id"))
	if err != nil {
		WriteError(w, err)
		return
	}
	WriteJSON(w, http.StatusOK, map[string]any{"application": detail})
}

func (h *Handler) handleUpdateScreeningNote(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Note *string `json:"note"`
	}
	if err := DecodeStrictJSON(r, &body); err != nil {
		WriteError(w, err)
		return
	}
	if body.Note == nil {
		WriteError(w, domain.NewValidationError("Please correct the highlighted fields.", map[string]string{"note": "Note field is required."}))
		return
	}
	detail, err := h.Svc.UpdateScreeningNote(r.Context(), chi.URLParam(r, "id"), *body.Note)
	if err != nil {
		WriteError(w, err)
		return
	}
	WriteJSON(w, http.StatusOK, map[string]any{"application": detail})
}

func (h *Handler) handleUpdateScreeningDecision(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Decision string `json:"decision"`
	}
	if err := DecodeStrictJSON(r, &body); err != nil {
		WriteError(w, err)
		return
	}
	row, err := h.Svc.UpdateScreeningDecision(r.Context(), chi.URLParam(r, "id"), body.Decision)
	if err != nil {
		WriteError(w, err)
		return
	}
	WriteJSON(w, http.StatusOK, map[string]any{"application": row})
}

func (h *Handler) handleReadCV(w http.ResponseWriter, r *http.Request) {
	u, _ := UserFromContext(r.Context())
	data, err := h.Svc.ReadCV(r.Context(), chi.URLParam(r, "id"), u.ID, u.Role, u.ResourceID)
	if err != nil {
		WriteError(w, err)
		return
	}
	w.Header().Set("Content-Type", "application/pdf")
	w.Header().Set("X-Content-Type-Options", "nosniff")
	w.WriteHeader(http.StatusOK)
	_, _ = w.Write(data)
}

func (h *Handler) handleGenerateSchedule(w http.ResponseWriter, r *http.Request) {
	var body service.GenerateScheduleInput
	if err := DecodeStrictJSON(r, &body); err != nil {
		WriteError(w, err)
		return
	}
	sched, err := h.Svc.GenerateSchedule(r.Context(), chi.URLParam(r, "id"), body)
	if err != nil {
		WriteError(w, err)
		return
	}
	WriteJSON(w, http.StatusOK, sched)
}

func (h *Handler) handleGetSchedule(w http.ResponseWriter, r *http.Request) {
	sched, err := h.Svc.GetSchedule(r.Context(), chi.URLParam(r, "id"))
	if err != nil {
		WriteError(w, err)
		return
	}
	WriteJSON(w, http.StatusOK, sched)
}

func (h *Handler) handleEditAssignment(w http.ResponseWriter, r *http.Request) {
	var body service.EditAssignmentInput
	if err := DecodeStrictJSON(r, &body); err != nil {
		WriteError(w, err)
		return
	}
	sched, err := h.Svc.EditAssignment(r.Context(), chi.URLParam(r, "id"), chi.URLParam(r, "assignmentId"), body)
	if err != nil {
		WriteError(w, err)
		return
	}
	WriteJSON(w, http.StatusOK, sched)
}

func (h *Handler) handleSaveSchedule(w http.ResponseWriter, r *http.Request) {
	sched, err := h.Svc.SaveScheduleDraft(r.Context(), chi.URLParam(r, "id"))
	if err != nil {
		WriteError(w, err)
		return
	}
	WriteJSON(w, http.StatusOK, sched)
}

func (h *Handler) handleConfirmSchedule(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Revision int `json:"revision"`
	}
	if err := DecodeStrictJSON(r, &body); err != nil {
		WriteError(w, err)
		return
	}
	sched, err := h.Svc.ConfirmSchedule(r.Context(), chi.URLParam(r, "id"), body.Revision)
	if err != nil {
		WriteError(w, err)
		return
	}
	WriteJSON(w, http.StatusOK, sched)
}

func (h *Handler) handleExportScheduleCSV(w http.ResponseWriter, r *http.Request) {
	data, err := h.Svc.ExportScheduleCSV(r.Context(), chi.URLParam(r, "id"))
	if err != nil {
		WriteError(w, err)
		return
	}
	w.Header().Set("Content-Type", "text/csv; charset=utf-8")
	w.Header().Set("Content-Disposition", `attachment; filename="interview-schedule.csv"`)
	w.WriteHeader(http.StatusOK)
	_, _ = w.Write(data)
}

func (h *Handler) handleListMyInterviews(w http.ResponseWriter, r *http.Request) {
	u, _ := UserFromContext(r.Context())
	list, err := h.Svc.ListMyInterviews(r.Context(), u.ResourceID)
	if err != nil {
		WriteError(w, err)
		return
	}
	WriteJSON(w, http.StatusOK, map[string]any{"interviews": list})
}

func (h *Handler) handleGetInterviewDetail(w http.ResponseWriter, r *http.Request) {
	u, _ := UserFromContext(r.Context())
	detail, err := h.Svc.GetInterviewDetail(r.Context(), chi.URLParam(r, "id"), u.ResourceID)
	if err != nil {
		WriteError(w, err)
		return
	}
	WriteJSON(w, http.StatusOK, detail)
}

func (h *Handler) handleSubmitAssessment(w http.ResponseWriter, r *http.Request) {
	u, _ := UserFromContext(r.Context())
	var body struct {
		Feedback string `json:"feedback"`
	}
	if err := DecodeStrictJSON(r, &body); err != nil {
		WriteError(w, err)
		return
	}
	asmt, err := h.Svc.SubmitAssessment(r.Context(), chi.URLParam(r, "id"), u.ResourceID, body.Feedback)
	if err != nil {
		WriteError(w, err)
		return
	}
	WriteJSON(w, http.StatusCreated, asmt)
}

func (h *Handler) handleListCampaignResults(w http.ResponseWriter, r *http.Request) {
	rows, err := h.Svc.ListCampaignResults(r.Context(), chi.URLParam(r, "id"))
	if err != nil {
		WriteError(w, err)
		return
	}
	WriteJSON(w, http.StatusOK, map[string]any{"applications": rows})
}

func (h *Handler) handleRecordResult(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Decision string `json:"decision"`
	}
	if err := DecodeStrictJSON(r, &body); err != nil {
		WriteError(w, err)
		return
	}
	res, err := h.Svc.RecordResult(r.Context(), chi.URLParam(r, "id"), body.Decision)
	if err != nil {
		WriteError(w, err)
		return
	}
	WriteJSON(w, http.StatusOK, res)
}

func (h *Handler) handlePublishResult(w http.ResponseWriter, r *http.Request) {
	var body struct {
		ApplicationID    string `json:"applicationId"`
		ExpectedDecision string `json:"expectedDecision"`
	}
	if err := DecodeStrictJSON(r, &body); err != nil {
		WriteError(w, err)
		return
	}
	res, err := h.Svc.PublishResult(r.Context(), chi.URLParam(r, "id"), body.ApplicationID, body.ExpectedDecision)
	if err != nil {
		WriteError(w, err)
		return
	}
	WriteJSON(w, http.StatusOK, res)
}

func (h *Handler) handleGetApplicationResult(w http.ResponseWriter, r *http.Request) {
	u, _ := UserFromContext(r.Context())
	res, err := h.Svc.GetApplicationResult(r.Context(), chi.URLParam(r, "id"), u.ID, u.Role)
	if err != nil {
		WriteError(w, err)
		return
	}
	WriteJSON(w, http.StatusOK, map[string]any{"result": res})
}

func (h *Handler) handleListNotifications(w http.ResponseWriter, r *http.Request) {
	u, _ := UserFromContext(r.Context())
	list, err := h.Svc.ListNotifications(r.Context(), u.ID)
	if err != nil {
		WriteError(w, err)
		return
	}
	WriteJSON(w, http.StatusOK, map[string]any{"notifications": list})
}
