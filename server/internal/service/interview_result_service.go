package service

import (
	"context"
	"errors"
	"strings"

	"clubflow/server/internal/domain"
	"github.com/jackc/pgx/v5"
)

func (s *Service) ListMyInterviews(ctx context.Context, interviewerResourceID string) ([]domain.InterviewDTO, error) {
	today, err := s.Store.GetToday(ctx, s.DefaultDate)
	if err != nil {
		return nil, err
	}
	rows, err := s.Store.Pool.Query(ctx, `
		SELECT sa.id, sa.application_id, a.student_name, a.position_id, p.title,
		       sa.assign_date, COALESCE(sa.start_time, ''), COALESCE(sa.end_time, ''), COALESCE(r.name, ''),
		       (asmt.id IS NOT NULL) AS assessed
		FROM schedule_assignments sa
		JOIN schedules sc ON sc.id = sa.schedule_id
		JOIN applications a ON a.id = sa.application_id
		JOIN positions p ON p.id = a.position_id
		LEFT JOIN rooms r ON r.id = sa.room_id
		LEFT JOIN assessments asmt ON asmt.assignment_id = sa.id
		WHERE sc.status = 'CONFIRMED' AND sa.interviewer_id = $1
		ORDER BY sa.assign_date ASC, sa.start_time ASC, sa.id ASC
	`, interviewerResourceID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := []domain.InterviewDTO{}
	for rows.Next() {
		var iv domain.InterviewDTO
		if err := rows.Scan(
			&iv.ID, &iv.ApplicationID, &iv.Applicant, &iv.PositionID, &iv.Position,
			&iv.Date, &iv.Start, &iv.End, &iv.Room, &iv.Assessed,
		); err != nil {
			return nil, err
		}
		iv.Completed = today > iv.Date
		out = append(out, iv)
	}
	return out, rows.Err()
}

func (s *Service) GetInterviewDetail(ctx context.Context, assignmentID, interviewerResourceID string) (domain.InterviewDetailDTO, error) {
	today, err := s.Store.GetToday(ctx, s.DefaultDate)
	if err != nil {
		return domain.InterviewDetailDTO{}, err
	}
	var iv domain.InterviewDetailDTO
	var asmtID, asmtFeedback, asmtSubmittedAt *string
	err = s.Store.Pool.QueryRow(ctx, `
		SELECT sa.id, sa.application_id, a.student_name, a.position_id, p.title,
		       sa.assign_date, COALESCE(sa.start_time, ''), COALESCE(sa.end_time, ''), COALESCE(r.name, ''),
		       asmt.id, asmt.feedback, asmt.submitted_at
		FROM schedule_assignments sa
		JOIN schedules sc ON sc.id = sa.schedule_id
		JOIN applications a ON a.id = sa.application_id
		JOIN positions p ON p.id = a.position_id
		LEFT JOIN rooms r ON r.id = sa.room_id
		LEFT JOIN assessments asmt ON asmt.assignment_id = sa.id
		WHERE sa.id = $1 AND sc.status = 'CONFIRMED' AND sa.interviewer_id = $2
	`, assignmentID, interviewerResourceID).Scan(
		&iv.ID, &iv.ApplicationID, &iv.Applicant, &iv.PositionID, &iv.Position,
		&iv.Date, &iv.Start, &iv.End, &iv.Room,
		&asmtID, &asmtFeedback, &asmtSubmittedAt,
	)
	if errors.Is(err, pgx.ErrNoRows) {
		return domain.InterviewDetailDTO{}, domain.NewNotFound("Interview not found.")
	}
	if err != nil {
		return domain.InterviewDetailDTO{}, err
	}
	iv.Completed = today > iv.Date
	iv.CVPath = "/api/applications/" + iv.ApplicationID + "/cv"
	if asmtID != nil && asmtFeedback != nil && asmtSubmittedAt != nil {
		iv.Assessed = true
		iv.Assessment = &domain.AssessmentDTO{
			ID:            *asmtID,
			AssignmentID:  iv.ID,
			ApplicationID: iv.ApplicationID,
			Feedback:      *asmtFeedback,
			SubmittedAt:   *asmtSubmittedAt,
		}
	}
	return iv, nil
}

// SubmitAssessment enforces R8 & S4: only assigned interviewer, once, after confirmation & completion.
func (s *Service) SubmitAssessment(ctx context.Context, assignmentID, interviewerResourceID, feedback string) (domain.AssessmentDTO, error) {
	trimmed := strings.TrimSpace(feedback)
	if trimmed == "" || len([]rune(trimmed)) > domain.MaxFeedbackLen {
		return domain.AssessmentDTO{}, domain.NewValidationError("Please correct the highlighted fields.", map[string]string{
			"feedback": "Enter feedback between 1 and 2,000 characters.",
		})
	}

	today, err := s.Store.GetToday(ctx, s.DefaultDate)
	if err != nil {
		return domain.AssessmentDTO{}, err
	}

	tx, err := s.Store.Pool.Begin(ctx)
	if err != nil {
		return domain.AssessmentDTO{}, err
	}
	defer tx.Rollback(ctx)

	var appID, assignDate string
	err = tx.QueryRow(ctx, `
		SELECT sa.application_id, sa.assign_date
		FROM schedule_assignments sa
		JOIN schedules sc ON sc.id = sa.schedule_id
		WHERE sa.id = $1 AND sc.status = 'CONFIRMED' AND sa.interviewer_id = $2
		FOR UPDATE OF sa
	`, assignmentID, interviewerResourceID).Scan(&appID, &assignDate)
	if errors.Is(err, pgx.ErrNoRows) {
		return domain.AssessmentDTO{}, domain.NewNotFound("Interview not found.")
	}
	if err != nil {
		return domain.AssessmentDTO{}, err
	}

	if today <= assignDate {
		return domain.AssessmentDTO{}, domain.NewConflict("STATE_CONFLICT", "Interview has not completed yet.", nil)
	}

	var existing int
	if err := tx.QueryRow(ctx, `SELECT COUNT(*) FROM assessments WHERE assignment_id = $1`, assignmentID).Scan(&existing); err != nil {
		return domain.AssessmentDTO{}, err
	}
	if existing > 0 {
		return domain.AssessmentDTO{}, domain.NewConflict("STATE_CONFLICT", "Assessment has already been submitted for this interview.", nil)
	}

	asmt := domain.AssessmentDTO{
		ID:            s.newID("asmt"),
		AssignmentID:  assignmentID,
		ApplicationID: appID,
		Feedback:      trimmed,
		SubmittedAt:   s.nowISO(),
	}
	if _, err := tx.Exec(ctx, `
		INSERT INTO assessments (id, assignment_id, application_id, interviewer_id, feedback, submitted_at)
		VALUES ($1,$2,$3,$4,$5,$6)
	`, asmt.ID, asmt.AssignmentID, asmt.ApplicationID, interviewerResourceID, asmt.Feedback, asmt.SubmittedAt); err != nil {
		return domain.AssessmentDTO{}, err
	}
	if err := tx.Commit(ctx); err != nil {
		return domain.AssessmentDTO{}, err
	}
	return asmt, nil
}

func (s *Service) ListCampaignResults(ctx context.Context, campaignID string) ([]domain.ResultRowDTO, error) {
	_, _, ok, err := s.Store.LoadCampaign(ctx, campaignID)
	if err != nil {
		return nil, err
	}
	if !ok {
		return nil, domain.NewNotFound("Campaign not found.")
	}

	rows, err := s.Store.Pool.Query(ctx, `
		SELECT a.id, a.student_name, p.title,
		       asmt.feedback, asmt.submitted_at,
		       res.decision, res.published_at
		FROM schedule_assignments sa
		JOIN schedules sc ON sc.id = sa.schedule_id
		JOIN applications a ON a.id = sa.application_id
		JOIN positions p ON p.id = a.position_id
		LEFT JOIN assessments asmt ON asmt.application_id = a.id
		LEFT JOIN results res ON res.application_id = a.id
		WHERE sc.campaign_id = $1 AND sc.status = 'CONFIRMED'
		ORDER BY a.id ASC
	`, campaignID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := []domain.ResultRowDTO{}
	for rows.Next() {
		var r domain.ResultRowDTO
		var fb, subAt, decision, pubAt *string
		if err := rows.Scan(&r.ApplicationID, &r.Applicant, &r.Position, &fb, &subAt, &decision, &pubAt); err != nil {
			return nil, err
		}
		if fb != nil && subAt != nil {
			r.Assessment = &domain.AssessmentSummaryDTO{
				Feedback:    *fb,
				SubmittedAt: *subAt,
			}
		}
		if decision != nil {
			r.Result = &domain.ResultDTO{
				ApplicationID: r.ApplicationID,
				Decision:      *decision,
				PublishedAt:   pubAt,
			}
		}
		out = append(out, r)
	}
	return out, rows.Err()
}

func (s *Service) RecordResult(ctx context.Context, applicationID, decision string) (domain.ResultDTO, error) {
	if decision != "PASS" && decision != "FAIL" {
		return domain.ResultDTO{}, domain.NewValidationError("Please correct the highlighted fields.", map[string]string{
			"decision": "Choose PASS or FAIL.",
		})
	}

	tx, err := s.Store.Pool.Begin(ctx)
	if err != nil {
		return domain.ResultDTO{}, err
	}
	defer tx.Rollback(ctx)

	var appExists int
	if err := tx.QueryRow(ctx, `SELECT COUNT(*) FROM applications WHERE id = $1`, applicationID).Scan(&appExists); err != nil {
		return domain.ResultDTO{}, err
	}
	if appExists == 0 {
		return domain.ResultDTO{}, domain.NewNotFound("Application not found.")
	}

	var hasAssessment int
	if err := tx.QueryRow(ctx, `SELECT COUNT(*) FROM assessments WHERE application_id = $1`, applicationID).Scan(&hasAssessment); err != nil {
		return domain.ResultDTO{}, err
	}
	if hasAssessment == 0 {
		return domain.ResultDTO{}, domain.NewConflict("STATE_CONFLICT", "Cannot record a result before an interview assessment is submitted.", nil)
	}

	var publishedAt *string
	err = tx.QueryRow(ctx, `SELECT published_at FROM results WHERE application_id = $1 FOR UPDATE`, applicationID).Scan(&publishedAt)
	if err == nil && publishedAt != nil {
		return domain.ResultDTO{}, domain.NewConflict("STATE_CONFLICT", "Published results cannot be modified.", nil)
	}
	if err != nil && !errors.Is(err, pgx.ErrNoRows) {
		return domain.ResultDTO{}, err
	}

	if _, err := tx.Exec(ctx, `
		INSERT INTO results (application_id, decision, published_at)
		VALUES ($1, $2, NULL)
		ON CONFLICT (application_id) DO UPDATE SET decision = EXCLUDED.decision
	`, applicationID, decision); err != nil {
		return domain.ResultDTO{}, err
	}
	if err := tx.Commit(ctx); err != nil {
		return domain.ResultDTO{}, err
	}
	return domain.ResultDTO{
		ApplicationID: applicationID,
		Decision:      decision,
		PublishedAt:   nil,
	}, nil
}

func (s *Service) PublishResult(ctx context.Context, campaignID, applicationID, expectedDecision string) (domain.ResultDTO, error) {
	fields := map[string]string{}
	if strings.TrimSpace(applicationID) == "" {
		fields["applicationId"] = "Application ID is required."
	}
	if expectedDecision != "PASS" && expectedDecision != "FAIL" {
		fields["expectedDecision"] = "Choose PASS or FAIL."
	}
	if len(fields) > 0 {
		return domain.ResultDTO{}, domain.NewValidationError("Please correct the highlighted fields.", fields)
	}

	tx, err := s.Store.Pool.Begin(ctx)
	if err != nil {
		return domain.ResultDTO{}, err
	}
	defer tx.Rollback(ctx)

	var applicantUserID, positionID string
	err = tx.QueryRow(ctx, `
		SELECT applicant_user_id, position_id FROM applications
		WHERE id = $1 AND campaign_id = $2
	`, applicationID, campaignID).Scan(&applicantUserID, &positionID)
	if errors.Is(err, pgx.ErrNoRows) {
		return domain.ResultDTO{}, domain.NewNotFound("Application not found in this campaign.")
	}
	if err != nil {
		return domain.ResultDTO{}, err
	}

	var decision string
	var publishedAt *string
	err = tx.QueryRow(ctx, `SELECT decision, published_at FROM results WHERE application_id = $1 FOR UPDATE`, applicationID).Scan(&decision, &publishedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return domain.ResultDTO{}, domain.NewConflict("STATE_CONFLICT", "No decision has been recorded for this application.", nil)
	}
	if err != nil {
		return domain.ResultDTO{}, err
	}

	if decision != expectedDecision {
		return domain.ResultDTO{}, domain.NewConflict(
			"STATE_CONFLICT",
			"Recorded decision differs from expectedDecision.",
			map[string]any{
				"currentResult": domain.ResultDTO{
					ApplicationID: applicationID,
					Decision:      decision,
					PublishedAt:   publishedAt,
				},
			},
		)
	}

	// Idempotent retry if already published
	if publishedAt != nil {
		if err := tx.Commit(ctx); err != nil {
			return domain.ResultDTO{}, err
		}
		return domain.ResultDTO{
			ApplicationID: applicationID,
			Decision:      decision,
			PublishedAt:   publishedAt,
		}, nil
	}

	now := s.nowISO()
	if _, err := tx.Exec(ctx, `UPDATE results SET published_at = $2 WHERE application_id = $1`, applicationID, now); err != nil {
		return domain.ResultDTO{}, err
	}

	notifID := s.newID("notif")
	if _, err := tx.Exec(ctx, `
		INSERT INTO notifications (id, applicant_user_id, application_id, position_id, decision, published_at)
		VALUES ($1,$2,$3,$4,$5,$6)
		ON CONFLICT (application_id) DO NOTHING
	`, notifID, applicantUserID, applicationID, positionID, decision, now); err != nil {
		return domain.ResultDTO{}, err
	}

	if err := tx.Commit(ctx); err != nil {
		return domain.ResultDTO{}, err
	}
	return domain.ResultDTO{
		ApplicationID: applicationID,
		Decision:      decision,
		PublishedAt:   &now,
	}, nil
}

func (s *Service) GetApplicationResult(ctx context.Context, applicationID, callerUserID, callerRole string) (*domain.ResultDTO, error) {
	var ownerUserID string
	err := s.Store.Pool.QueryRow(ctx, `SELECT applicant_user_id FROM applications WHERE id = $1`, applicationID).Scan(&ownerUserID)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, domain.NewNotFound("Application not found.")
	}
	if err != nil {
		return nil, err
	}
	if callerRole == "applicant" && ownerUserID != callerUserID {
		return nil, domain.NewNotFound("Application not found.")
	}

	var decision string
	var publishedAt *string
	err = s.Store.Pool.QueryRow(ctx, `SELECT decision, published_at FROM results WHERE application_id = $1`, applicationID).Scan(&decision, &publishedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	if callerRole == "applicant" && publishedAt == nil {
		return nil, nil
	}
	return &domain.ResultDTO{
		ApplicationID: applicationID,
		Decision:      decision,
		PublishedAt:   publishedAt,
	}, nil
}

func (s *Service) ListNotifications(ctx context.Context, callerUserID string) ([]domain.NotificationDTO, error) {
	rows, err := s.Store.Pool.Query(ctx, `
		SELECT id, application_id, position_id, decision, published_at
		FROM notifications
		WHERE applicant_user_id = $1
		ORDER BY created_at DESC, id ASC
	`, callerUserID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := []domain.NotificationDTO{}
	for rows.Next() {
		var n domain.NotificationDTO
		if err := rows.Scan(&n.ID, &n.ApplicationID, &n.PositionID, &n.Decision, &n.PublishedAt); err != nil {
			return nil, err
		}
		out = append(out, n)
	}
	return out, rows.Err()
}
