package domain

import "fmt"

const (
	statusBadRequest      = 400
	statusUnauthorized    = 401
	statusForbidden       = 403
	statusNotFound        = 404
	statusConflict        = 409
	statusPayloadTooLarge = 413
)

type AppError struct {
	Status  int               `json:"-"`
	Code    string            `json:"code"`
	Message string            `json:"message"`
	Fields  map[string]string `json:"fields"`
	Details map[string]any    `json:"details"`
}

func (e *AppError) Error() string {
	return fmt.Sprintf("%s: %s", e.Code, e.Message)
}

func NewValidationError(message string, fields map[string]string) *AppError {
	if fields == nil {
		fields = map[string]string{}
	}
	if message == "" {
		message = "Please correct the highlighted fields."
	}
	return &AppError{
		Status:  statusBadRequest,
		Code:    "VALIDATION_ERROR",
		Message: message,
		Fields:  fields,
		Details: map[string]any{},
	}
}

func NewUnauthorized(message string) *AppError {
	if message == "" {
		message = "Authentication required."
	}
	return &AppError{
		Status:  statusUnauthorized,
		Code:    "UNAUTHENTICATED",
		Message: message,
		Fields:  map[string]string{},
		Details: map[string]any{},
	}
}

func NewForbidden(message string) *AppError {
	if message == "" {
		message = "You do not have permission to perform this action."
	}
	return &AppError{
		Status:  statusForbidden,
		Code:    "FORBIDDEN",
		Message: message,
		Fields:  map[string]string{},
		Details: map[string]any{},
	}
}

func NewNotFound(message string) *AppError {
	if message == "" {
		message = "Resource not found."
	}
	return &AppError{
		Status:  statusNotFound,
		Code:    "NOT_FOUND",
		Message: message,
		Fields:  map[string]string{},
		Details: map[string]any{},
	}
}

func NewConflict(code, message string, details map[string]any) *AppError {
	if code == "" {
		code = "STATE_CONFLICT"
	}
	if details == nil {
		details = map[string]any{}
	}
	return &AppError{
		Status:  statusConflict,
		Code:    code,
		Message: message,
		Fields:  map[string]string{},
		Details: details,
	}
}

func NewPayloadTooLarge(message string) *AppError {
	if message == "" {
		message = "Request payload exceeds the maximum allowed size."
	}
	return &AppError{
		Status:  statusPayloadTooLarge,
		Code:    "PAYLOAD_TOO_LARGE",
		Message: message,
		Fields:  map[string]string{},
		Details: map[string]any{},
	}
}

type User struct {
	ID           string `json:"id"`
	Handle       string `json:"-"`
	Email        string `json:"-"`
	PasswordHash string `json:"-"`
	Name         string `json:"name"`
	Role         string `json:"role"`
	ResourceID   string `json:"-"`
}

type PositionDTO struct {
	ID           string `json:"id"`
	Title        string `json:"title"`
	Description  string `json:"description"`
	Requirements string `json:"requirements"`
	Quota        *int   `json:"quota"`
}

type DepartmentDTO struct {
	ID        string        `json:"id"`
	Name      string        `json:"name"`
	Positions []PositionDTO `json:"positions"`
}

type PublicCampaignDTO struct {
	ID                    string          `json:"id"`
	Name                  string          `json:"name"`
	Club                  string          `json:"club"`
	Description           string          `json:"description"`
	OpensAt               string          `json:"opensAt"`
	ClosesAt              string          `json:"closesAt"`
	Instructions          string          `json:"instructions"`
	AcceptingApplications bool            `json:"acceptingApplications"`
	Departments           []DepartmentDTO `json:"departments"`
}

type ExecutiveCampaignDTO struct {
	ID           string          `json:"id"`
	Name         string          `json:"name"`
	Club         string          `json:"club"`
	Description  string          `json:"description"`
	OpensAt      *string         `json:"opensAt"`
	ClosesAt     *string         `json:"closesAt"`
	Instructions string          `json:"instructions"`
	Departments  []DepartmentDTO `json:"departments"`
	State        string          `json:"state"`
	Locked       bool            `json:"locked"`
}

type SlotDTO struct {
	ID    string `json:"id"`
	Start string `json:"start"`
	End   string `json:"end"`
}

type SetupInterviewerDTO struct {
	ID          string   `json:"id"`
	PositionIDs []string `json:"positionIds"`
	SlotIDs     []string `json:"slotIds"`
}

type SetupDTO struct {
	Date            string                `json:"date"`
	DurationMinutes int                   `json:"durationMinutes"`
	Slots           []SlotDTO             `json:"slots"`
	SelectedRoomIDs []string              `json:"selectedRoomIds"`
	Interviewers    []SetupInterviewerDTO `json:"interviewers"`
}

type CatalogueItemDTO struct {
	ID   string `json:"id"`
	Name string `json:"name"`
}

type InterviewSetupResponseDTO struct {
	Setup                *SetupDTO          `json:"setup"`
	RoomCatalogue        []CatalogueItemDTO `json:"roomCatalogue"`
	InterviewerCatalogue []CatalogueItemDTO `json:"interviewerCatalogue"`
	Locked               bool               `json:"locked"`
}

type ApplicantSlotsResponseDTO struct {
	Date            *string   `json:"date"`
	DurationMinutes *int      `json:"durationMinutes"`
	Slots           []SlotDTO `json:"slots"`
}

type OwnedInterviewDTO struct {
	Date  string `json:"date"`
	Start string `json:"start"`
	End   string `json:"end"`
	Room  string `json:"room"`
}

type ResultDTO struct {
	ApplicationID string  `json:"applicationId"`
	Decision      string  `json:"decision"`
	PublishedAt   *string `json:"publishedAt"`
}

type OwnedApplicationDTO struct {
	ID              string             `json:"id"`
	CampaignID      string             `json:"campaignId"`
	PositionID      string             `json:"positionId"`
	Position        string             `json:"position"`
	SubmittedAt     string             `json:"submittedAt"`
	ScreeningStatus string             `json:"screeningStatus"`
	Interview       *OwnedInterviewDTO `json:"interview"`
	Result          *ResultDTO         `json:"result"`
}

type ReviewRowDTO struct {
	ID              string `json:"id"`
	PositionID      string `json:"positionId"`
	Position        string `json:"position"`
	Applicant       string `json:"applicant"`
	SubmittedAt     string `json:"submittedAt"`
	ScreeningStatus string `json:"screeningStatus"`
}

type ReviewDetailDTO struct {
	ID              string `json:"id"`
	PositionID      string `json:"positionId"`
	Position        string `json:"position"`
	Applicant       string `json:"applicant"`
	ScreeningStatus string `json:"screeningStatus"`
	SubmittedAt     string `json:"submittedAt"`
	CampaignID      string `json:"campaignId"`
	StudentName     string `json:"studentName"`
	StudentID       string `json:"studentId"`
	StudentEmail    string `json:"studentEmail"`
	Statement       string `json:"statement"`
	Note            string `json:"note"`
	CVPath          string `json:"cvPath"`
}

type ReviewSummaryDTO struct {
	Total            int `json:"total"`
	UniqueApplicants int `json:"uniqueApplicants"`
	Submitted        int `json:"submitted"`
	Shortlisted      int `json:"shortlisted"`
	Rejected         int `json:"rejected"`
}

type PaginationDTO struct {
	Page          int `json:"page"`
	PageSize      int `json:"pageSize"`
	FilteredTotal int `json:"filteredTotal"`
}

type ConflictRefDTO struct {
	Kind               string `json:"kind"`
	OtherApplicationID string `json:"otherApplicationId"`
}

type AssignmentDTO struct {
	ID            string           `json:"id"`
	ApplicationID string           `json:"applicationId"`
	ApplicantID   string           `json:"applicantId"`
	Applicant     string           `json:"applicant"`
	PositionID    string           `json:"positionId"`
	Position      string           `json:"position"`
	InterviewerID *string          `json:"interviewerId"`
	Interviewer   *string          `json:"interviewer"`
	RoomID        *string          `json:"roomId"`
	Room          *string          `json:"room"`
	Start         *string          `json:"start"`
	End           *string          `json:"end"`
	Status        string           `json:"status"`
	Reason        *string          `json:"reason"`
	Conflicts     []ConflictRefDTO `json:"conflicts"`
}

type ScheduleDTO struct {
	ID              string          `json:"id"`
	CampaignID      string          `json:"campaignId"`
	Status          string          `json:"status"`
	Revision        int             `json:"revision"`
	Stale           bool            `json:"stale"`
	Date            string          `json:"date"`
	WindowStart     string          `json:"windowStart"`
	WindowEnd       string          `json:"windowEnd"`
	DurationMinutes int             `json:"durationMinutes"`
	Assignments     []AssignmentDTO `json:"assignments"`
}

type BlockerDTO struct {
	ApplicationID *string `json:"applicationId"`
	Reason        string  `json:"reason"`
}

type AssessmentDTO struct {
	ID            string `json:"id"`
	AssignmentID  string `json:"assignmentId"`
	ApplicationID string `json:"applicationId"`
	Feedback      string `json:"feedback"`
	SubmittedAt   string `json:"submittedAt"`
}

type AssessmentSummaryDTO struct {
	Feedback    string `json:"feedback"`
	SubmittedAt string `json:"submittedAt"`
}

type InterviewDTO struct {
	ID            string `json:"id"`
	ApplicationID string `json:"applicationId"`
	Applicant     string `json:"applicant"`
	PositionID    string `json:"positionId"`
	Position      string `json:"position"`
	Date          string `json:"date"`
	Start         string `json:"start"`
	End           string `json:"end"`
	Room          string `json:"room"`
	Completed     bool   `json:"completed"`
	Assessed      bool   `json:"assessed"`
}

type InterviewDetailDTO struct {
	InterviewDTO
	CVPath     string         `json:"cvPath"`
	Assessment *AssessmentDTO `json:"assessment"`
}

type ResultRowDTO struct {
	ApplicationID string                `json:"applicationId"`
	Applicant     string                `json:"applicant"`
	Position      string                `json:"position"`
	Assessment    *AssessmentSummaryDTO `json:"assessment"`
	Result        *ResultDTO            `json:"result"`
}

type NotificationDTO struct {
	ID            string `json:"id"`
	ApplicationID string `json:"applicationId"`
	PositionID    string `json:"positionId"`
	Decision      string `json:"decision"`
	PublishedAt   string `json:"publishedAt"`
}
