package service

import (
	"bytes"
	"context"
	"encoding/csv"
	"errors"
	"fmt"
	"strings"

	"clubflow/server/internal/domain"
	"clubflow/server/internal/repo/postgres"
	"github.com/jackc/pgx/v5"
)

func (s *Service) SubmitApplication(ctx context.Context, campaignID, userID, applicantResourceID string, in domain.ApplicationInput) (domain.OwnedApplicationDTO, error) {
	c, isDiscoverable, ok, err := s.Store.LoadCampaign(ctx, campaignID)
	if err != nil {
		return domain.OwnedApplicationDTO{}, err
	}
	if !ok || c.State != "Published" {
		return domain.OwnedApplicationDTO{}, domain.NewNotFound("Campaign not found.")
	}

	validPositions := map[string]bool{}
	posTitles := map[string]string{}
	for _, d := range c.Departments {
		for _, p := range d.Positions {
			validPositions[p.ID] = true
			posTitles[p.ID] = p.Title
		}
	}

	setup, err := s.Store.LoadSetup(ctx, campaignID)
	if err != nil {
		return domain.OwnedApplicationDTO{}, err
	}
	validSlots := map[string]bool{}
	if setup != nil {
		for _, sl := range setup.Slots {
			validSlots[sl.ID] = true
		}
	}

	// R2 & S5 validation before any DB or disk write
	if fields := domain.ValidateApplicationInput(in, validPositions, validSlots); len(fields) > 0 {
		return domain.OwnedApplicationDTO{}, domain.NewValidationError("Please correct the highlighted fields.", fields)
	}

	// R3 duplicate check before window check (per docs/api/05-applications.md)
	var existingID string
	err = s.Store.Pool.QueryRow(ctx, `
		SELECT id FROM applications
		WHERE campaign_id = $1 AND position_id = $2 AND applicant_user_id = $3
	`, campaignID, in.PositionID, userID).Scan(&existingID)
	if err == nil {
		return domain.OwnedApplicationDTO{}, domain.NewConflict(
			"DUPLICATE_APPLICATION",
			"An application already exists for this position.",
			map[string]any{"existingApplicationId": existingID},
		)
	}
	if !errors.Is(err, pgx.ErrNoRows) {
		return domain.OwnedApplicationDTO{}, err
	}

	// Campaign open window & lock check
	today, err := s.Store.GetToday(ctx, s.DefaultDate)
	if err != nil {
		return domain.OwnedApplicationDTO{}, err
	}
	if !isDiscoverable || c.Locked || c.OpensAt == nil || c.ClosesAt == nil || today < *c.OpensAt || today > *c.ClosesAt {
		return domain.OwnedApplicationDTO{}, domain.NewConflict("STATE_CONFLICT", "This campaign is no longer accepting applications.", nil)
	}

	// Save PDF under random safe storage key inside UPLOAD_DIR (S5)
	storageKey, err := s.Files.SavePDF(in.CVBytes)
	if err != nil {
		return domain.OwnedApplicationDTO{}, err
	}

	appID := s.nextSeqID(ctx, "applications", "A", 2)
	applicantID := applicantResourceID
	if applicantID == "" {
		applicantID = userID
	}
	submittedAt := s.nowISO()

	tx, err := s.Store.Pool.Begin(ctx)
	if err != nil {
		_ = s.Files.Delete(storageKey)
		return domain.OwnedApplicationDTO{}, err
	}
	defer tx.Rollback(ctx)

	if _, err := tx.Exec(ctx, `
		INSERT INTO applications (id, campaign_id, position_id, applicant_user_id, applicant_id, student_name, student_id, student_email, statement, screening_status, submitted_at)
		VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'SUBMITTED',$10)
	`, appID, campaignID, in.PositionID, userID, applicantID,
		strings.TrimSpace(in.StudentName),
		strings.TrimSpace(in.StudentID),
		strings.TrimSpace(in.StudentEmail),
		strings.TrimSpace(in.Statement),
		submittedAt,
	); err != nil {
		_ = s.Files.Delete(storageKey)
		// Handle concurrent duplicate unique-index violation
		var dupID string
		if qErr := s.Store.Pool.QueryRow(ctx, `
			SELECT id FROM applications WHERE campaign_id=$1 AND position_id=$2 AND applicant_user_id=$3
		`, campaignID, in.PositionID, userID).Scan(&dupID); qErr == nil {
			return domain.OwnedApplicationDTO{}, domain.NewConflict(
				"DUPLICATE_APPLICATION",
				"An application already exists for this position.",
				map[string]any{"existingApplicationId": dupID},
			)
		}
		return domain.OwnedApplicationDTO{}, err
	}

	for _, sid := range in.SlotIDs {
		if _, err := tx.Exec(ctx, `INSERT INTO application_slots (application_id, campaign_id, slot_id) VALUES ($1,$2,$3)`, appID, campaignID, sid); err != nil {
			_ = s.Files.Delete(storageKey)
			return domain.OwnedApplicationDTO{}, err
		}
	}

	if _, err := tx.Exec(ctx, `
		INSERT INTO cv_files (application_id, storage_key, original_name, mime_type, size_bytes)
		VALUES ($1,$2,'cv.pdf','application/pdf',$3)
	`, appID, storageKey, len(in.CVBytes)); err != nil {
		_ = s.Files.Delete(storageKey)
		return domain.OwnedApplicationDTO{}, err
	}

	if err := tx.Commit(ctx); err != nil {
		_ = s.Files.Delete(storageKey)
		return domain.OwnedApplicationDTO{}, err
	}

	return domain.OwnedApplicationDTO{
		ID:              appID,
		CampaignID:      campaignID,
		PositionID:      in.PositionID,
		Position:        posTitles[in.PositionID],
		SubmittedAt:     submittedAt,
		ScreeningStatus: "SUBMITTED",
		Interview:       nil,
		Result:          nil,
	}, nil
}

func (s *Service) ListMyApplications(ctx context.Context, userID string) ([]domain.OwnedApplicationDTO, error) {
	rows, err := s.Store.Pool.Query(ctx, `
		SELECT a.id, a.campaign_id, a.position_id, p.title, a.submitted_at, a.screening_status,
		       sa.assign_date, sa.start_time, sa.end_time, r.name, sc.status,
		       res.decision, res.published_at
		FROM applications a
		JOIN positions p ON p.id = a.position_id
		LEFT JOIN schedule_assignments sa ON sa.application_id = a.id
		LEFT JOIN schedules sc ON sc.id = sa.schedule_id AND sc.status = 'CONFIRMED'
		LEFT JOIN rooms r ON r.id = sa.room_id
		LEFT JOIN results res ON res.application_id = a.id AND res.published_at IS NOT NULL
		WHERE a.applicant_user_id = $1
		ORDER BY a.submitted_at DESC, a.id ASC
	`, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := []domain.OwnedApplicationDTO{}
	for rows.Next() {
		var dto domain.OwnedApplicationDTO
		var assignDate, startTime, endTime, roomName, schedStatus *string
		var decision, publishedAt *string
		if err := rows.Scan(
			&dto.ID, &dto.CampaignID, &dto.PositionID, &dto.Position, &dto.SubmittedAt, &dto.ScreeningStatus,
			&assignDate, &startTime, &endTime, &roomName, &schedStatus,
			&decision, &publishedAt,
		); err != nil {
			return nil, err
		}
		if schedStatus != nil && *schedStatus == "CONFIRMED" && assignDate != nil && startTime != nil && endTime != nil && roomName != nil {
			dto.Interview = &domain.OwnedInterviewDTO{
				Date:  *assignDate,
				Start: *startTime,
				End:   *endTime,
				Room:  *roomName,
			}
		}
		if decision != nil && publishedAt != nil {
			dto.Result = &domain.ResultDTO{
				ApplicationID: dto.ID,
				Decision:      *decision,
				PublishedAt:   publishedAt,
			}
		}
		out = append(out, dto)
	}
	return out, rows.Err()
}

type ReviewListQuery struct {
	Q          string
	Status     string
	PositionID string
	Sort       string
	Page       int
	PageSize   int
}

type ReviewListResponse struct {
	Applications []domain.ReviewRowDTO   `json:"applications"`
	Summary      domain.ReviewSummaryDTO `json:"summary"`
	Pagination   domain.PaginationDTO    `json:"pagination"`
}

func (s *Service) ListCampaignApplications(ctx context.Context, campaignID string, q ReviewListQuery) (ReviewListResponse, error) {
	c, _, ok, err := s.Store.LoadCampaign(ctx, campaignID)
	if err != nil {
		return ReviewListResponse{}, err
	}
	if !ok {
		return ReviewListResponse{}, domain.NewNotFound("Campaign not found.")
	}

	if q.PositionID != "" {
		found := false
		for _, d := range c.Departments {
			for _, p := range d.Positions {
				if p.ID == q.PositionID {
					found = true
					break
				}
			}
		}
		if !found {
			return ReviewListResponse{}, domain.NewValidationError("Invalid query parameters.", map[string]string{"positionId": "Unknown position ID for this campaign."})
		}
	}

	orderSQL, err := postgres.ReviewSortClause(q.Sort)
	if err != nil {
		return ReviewListResponse{}, domain.NewValidationError("Invalid query parameters.", map[string]string{"sort": "Invalid sort option."})
	}

	// Campaign-wide summary (unfiltered)
	var summary domain.ReviewSummaryDTO
	if err := s.Store.Pool.QueryRow(ctx, `
		SELECT COUNT(*),
		       COUNT(DISTINCT applicant_user_id),
		       COUNT(*) FILTER (WHERE screening_status = 'SUBMITTED'),
		       COUNT(*) FILTER (WHERE screening_status = 'SHORTLISTED'),
		       COUNT(*) FILTER (WHERE screening_status = 'REJECTED')
		FROM applications WHERE campaign_id = $1
	`, campaignID).Scan(&summary.Total, &summary.UniqueApplicants, &summary.Submitted, &summary.Shortlisted, &summary.Rejected); err != nil {
		return ReviewListResponse{}, err
	}

	whereClause, args := buildReviewFilter(campaignID, q)

	var filteredTotal int
	if err := s.Store.Pool.QueryRow(ctx, `
		SELECT COUNT(*)
		FROM applications a
		JOIN positions p ON p.id = a.position_id
	`+whereClause, args...).Scan(&filteredTotal); err != nil {
		return ReviewListResponse{}, err
	}

	limitIdx := len(args) + 1
	offsetIdx := len(args) + 2
	listArgs := append(append([]any{}, args...), q.PageSize, (q.Page-1)*q.PageSize)

	rows, err := s.Store.Pool.Query(ctx, fmt.Sprintf(`
		SELECT a.id, a.position_id, p.title, a.student_name, a.submitted_at, a.screening_status
		FROM applications a
		JOIN positions p ON p.id = a.position_id
		%s
		ORDER BY %s
		LIMIT $%d OFFSET $%d
	`, whereClause, orderSQL, limitIdx, offsetIdx), listArgs...)
	if err != nil {
		return ReviewListResponse{}, err
	}
	defer rows.Close()

	list := []domain.ReviewRowDTO{}
	for rows.Next() {
		var r domain.ReviewRowDTO
		if err := rows.Scan(&r.ID, &r.PositionID, &r.Position, &r.Applicant, &r.SubmittedAt, &r.ScreeningStatus); err != nil {
			return ReviewListResponse{}, err
		}
		list = append(list, r)
	}
	if err := rows.Err(); err != nil {
		return ReviewListResponse{}, err
	}

	return ReviewListResponse{
		Applications: list,
		Summary:      summary,
		Pagination: domain.PaginationDTO{
			Page:          q.Page,
			PageSize:      q.PageSize,
			FilteredTotal: filteredTotal,
		},
	}, nil
}

func buildReviewFilter(campaignID string, q ReviewListQuery) (string, []any) {
	conds := []string{"a.campaign_id = $1"}
	args := []any{campaignID}
	if q.Status != "" {
		args = append(args, q.Status)
		conds = append(conds, fmt.Sprintf("a.screening_status = $%d", len(args)))
	}
	if q.PositionID != "" {
		args = append(args, q.PositionID)
		conds = append(conds, fmt.Sprintf("a.position_id = $%d", len(args)))
	}
	if q.Q != "" {
		escaped := strings.NewReplacer(`\`, `\\`, `%`, `\%`, `_`, `\_`).Replace(q.Q)
		args = append(args, "%"+escaped+"%")
		idx := len(args)
		conds = append(conds, fmt.Sprintf(`(a.student_name ILIKE $%d ESCAPE '\' OR a.student_id ILIKE $%d ESCAPE '\' OR a.id ILIKE $%d ESCAPE '\' OR p.title ILIKE $%d ESCAPE '\')`, idx, idx, idx, idx))
	}
	return "WHERE " + strings.Join(conds, " AND "), args
}

func (s *Service) ExportApplicationsCSV(ctx context.Context, campaignID string, q ReviewListQuery) ([]byte, error) {
	c, _, ok, err := s.Store.LoadCampaign(ctx, campaignID)
	if err != nil {
		return nil, err
	}
	if !ok {
		return nil, domain.NewNotFound("Campaign not found.")
	}
	if q.PositionID != "" {
		found := false
		for _, d := range c.Departments {
			for _, p := range d.Positions {
				if p.ID == q.PositionID {
					found = true
					break
				}
			}
		}
		if !found {
			return nil, domain.NewValidationError("Invalid query parameters.", map[string]string{"positionId": "Unknown position ID for this campaign."})
		}
	}
	orderSQL, err := postgres.ReviewSortClause(q.Sort)
	if err != nil {
		return nil, domain.NewValidationError("Invalid query parameters.", map[string]string{"sort": "Invalid sort option."})
	}
	whereClause, args := buildReviewFilter(campaignID, q)

	rows, err := s.Store.Pool.Query(ctx, fmt.Sprintf(`
		SELECT a.id, a.student_name, p.title, a.screening_status, a.submitted_at
		FROM applications a
		JOIN positions p ON p.id = a.position_id
		%s
		ORDER BY %s
	`, whereClause, orderSQL), args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var buf bytes.Buffer
	w := csv.NewWriter(&buf)
	_ = w.Write([]string{"applicationId", "applicant", "position", "screeningStatus", "submittedAt"})
	for rows.Next() {
		var id, name, pos, status, sub string
		if err := rows.Scan(&id, &name, &pos, &status, &sub); err != nil {
			return nil, err
		}
		_ = w.Write([]string{
			domain.SanitizeCSVCell(id),
			domain.SanitizeCSVCell(name),
			domain.SanitizeCSVCell(pos),
			domain.SanitizeCSVCell(status),
			domain.SanitizeCSVCell(sub),
		})
	}
	w.Flush()
	return buf.Bytes(), rows.Err()
}

func (s *Service) GetApplicationDetail(ctx context.Context, applicationID string) (domain.ReviewDetailDTO, error) {
	var d domain.ReviewDetailDTO
	err := s.Store.Pool.QueryRow(ctx, `
		SELECT a.id, a.position_id, p.title, a.student_name, a.screening_status, a.submitted_at,
		       a.campaign_id, a.student_name, a.student_id, a.student_email, a.statement,
		       COALESCE(sn.note, '')
		FROM applications a
		JOIN positions p ON p.id = a.position_id
		LEFT JOIN screening_notes sn ON sn.application_id = a.id
		WHERE a.id = $1
	`, applicationID).Scan(
		&d.ID, &d.PositionID, &d.Position, &d.Applicant, &d.ScreeningStatus, &d.SubmittedAt,
		&d.CampaignID, &d.StudentName, &d.StudentID, &d.StudentEmail, &d.Statement, &d.Note,
	)
	if errors.Is(err, pgx.ErrNoRows) {
		return domain.ReviewDetailDTO{}, domain.NewNotFound("Application not found.")
	}
	if err != nil {
		return domain.ReviewDetailDTO{}, err
	}
	d.CVPath = "/api/applications/" + d.ID + "/cv"
	return d, nil
}

func (s *Service) UpdateScreeningNote(ctx context.Context, applicationID, note string) (domain.ReviewDetailDTO, error) {
	if len([]rune(note)) > domain.MaxScreeningNoteLen {
		return domain.ReviewDetailDTO{}, domain.NewValidationError("Please correct the highlighted fields.", map[string]string{
			"note": "Screening note must be at most 2,000 characters.",
		})
	}
	var campaignID string
	err := s.Store.Pool.QueryRow(ctx, `SELECT campaign_id FROM applications WHERE id = $1`, applicationID).Scan(&campaignID)
	if errors.Is(err, pgx.ErrNoRows) {
		return domain.ReviewDetailDTO{}, domain.NewNotFound("Application not found.")
	}
	if err != nil {
		return domain.ReviewDetailDTO{}, err
	}
	locked, err := s.Store.IsCampaignLocked(ctx, campaignID)
	if err != nil {
		return domain.ReviewDetailDTO{}, err
	}
	if locked {
		return domain.ReviewDetailDTO{}, domain.NewConflict("STATE_CONFLICT", "Screening notes are locked after schedule confirmation.", nil)
	}

	if _, err := s.Store.Pool.Exec(ctx, `
		INSERT INTO screening_notes (application_id, note, updated_at)
		VALUES ($1, $2, NOW())
		ON CONFLICT (application_id) DO UPDATE SET note = EXCLUDED.note, updated_at = NOW()
	`, applicationID, note); err != nil {
		return domain.ReviewDetailDTO{}, err
	}
	return s.GetApplicationDetail(ctx, applicationID)
}

// UpdateScreeningDecision enforces R4 (application-scoped) and R7 (confirmed lock).
func (s *Service) UpdateScreeningDecision(ctx context.Context, applicationID, decision string) (domain.ReviewRowDTO, error) {
	if decision != "SHORTLISTED" && decision != "REJECTED" {
		return domain.ReviewRowDTO{}, domain.NewValidationError("Please correct the highlighted fields.", map[string]string{
			"decision": "Choose SHORTLISTED or REJECTED.",
		})
	}

	tx, err := s.Store.Pool.Begin(ctx)
	if err != nil {
		return domain.ReviewRowDTO{}, err
	}
	defer tx.Rollback(ctx)

	var campaignID, prevStatus string
	err = tx.QueryRow(ctx, `SELECT campaign_id, screening_status FROM applications WHERE id = $1 FOR UPDATE`, applicationID).Scan(&campaignID, &prevStatus)
	if errors.Is(err, pgx.ErrNoRows) {
		return domain.ReviewRowDTO{}, domain.NewNotFound("Application not found.")
	}
	if err != nil {
		return domain.ReviewRowDTO{}, err
	}

	var schedStatus string
	err = tx.QueryRow(ctx, `SELECT status FROM schedules WHERE campaign_id = $1`, campaignID).Scan(&schedStatus)
	if err == nil && schedStatus == "CONFIRMED" {
		return domain.ReviewRowDTO{}, domain.NewConflict("STATE_CONFLICT", "Screening decisions are locked after schedule confirmation.", nil)
	}
	if err != nil && !errors.Is(err, pgx.ErrNoRows) {
		return domain.ReviewRowDTO{}, err
	}

	if prevStatus != decision {
		if _, err := tx.Exec(ctx, `UPDATE applications SET screening_status = $2 WHERE id = $1`, applicationID, decision); err != nil {
			return domain.ReviewRowDTO{}, err
		}
		// If shortlist membership changed, mark draft stale and increment revision
		if prevStatus == "SHORTLISTED" || decision == "SHORTLISTED" {
			if err := s.Store.InvalidateDraftScheduleTx(ctx, tx, campaignID); err != nil {
				return domain.ReviewRowDTO{}, err
			}
		}
	}

	var row domain.ReviewRowDTO
	if err := tx.QueryRow(ctx, `
		SELECT a.id, a.position_id, p.title, a.student_name, a.submitted_at, a.screening_status
		FROM applications a
		JOIN positions p ON p.id = a.position_id
		WHERE a.id = $1
	`, applicationID).Scan(&row.ID, &row.PositionID, &row.Position, &row.Applicant, &row.SubmittedAt, &row.ScreeningStatus); err != nil {
		return domain.ReviewRowDTO{}, err
	}

	if err := tx.Commit(ctx); err != nil {
		return domain.ReviewRowDTO{}, err
	}
	return row, nil
}

// ReadCV enforces S4 (Executive, owning Applicant, or confirmed assigned Interviewer).
func (s *Service) ReadCV(ctx context.Context, applicationID, callerUserID, callerRole, callerResourceID string) ([]byte, error) {
	var ownerUserID, storageKey string
	err := s.Store.Pool.QueryRow(ctx, `
		SELECT a.applicant_user_id, cf.storage_key
		FROM applications a
		JOIN cv_files cf ON cf.application_id = a.id
		WHERE a.id = $1
	`, applicationID).Scan(&ownerUserID, &storageKey)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, domain.NewNotFound("CV not found.")
	}
	if err != nil {
		return nil, err
	}

	switch callerRole {
	case "executive":
		// allowed
	case "applicant":
		if ownerUserID != callerUserID {
			return nil, domain.NewNotFound("CV not found.")
		}
	case "interviewer":
		var assigned int
		err := s.Store.Pool.QueryRow(ctx, `
			SELECT COUNT(*)
			FROM schedule_assignments sa
			JOIN schedules sc ON sc.id = sa.schedule_id
			WHERE sa.application_id = $1 AND sc.status = 'CONFIRMED' AND sa.interviewer_id = $2
		`, applicationID, callerResourceID).Scan(&assigned)
		if err != nil {
			return nil, err
		}
		if assigned == 0 {
			return nil, domain.NewNotFound("CV not found.")
		}
	default:
		return nil, domain.NewForbidden("Role not allowed.")
	}

	data, err := s.Files.Read(storageKey)
	if err != nil {
		return nil, domain.NewNotFound("CV file unavailable.")
	}
	return data, nil
}
