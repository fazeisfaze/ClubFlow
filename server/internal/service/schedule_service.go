package service

import (
	"bytes"
	"context"
	"encoding/csv"
	"errors"
	"sort"

	"clubflow/server/internal/domain"
	"github.com/jackc/pgx/v5"
)

type scheduleRecord struct {
	ID              string
	CampaignID      string
	Status          string
	Revision        int
	Stale           bool
	Date            string
	WindowStart     string
	WindowEnd       string
	DurationMinutes int
}

func (s *Service) loadScheduleResources(ctx context.Context, campaignID string, setup *domain.SetupDTO) ([]domain.SchedApplication, []domain.SchedInterviewer, []domain.SchedRoom, error) {
	slotMap := map[string]domain.SlotDTO{}
	if setup != nil {
		for _, sl := range setup.Slots {
			slotMap[sl.ID] = sl
		}
	}

	// Applications & their slots
	appRows, err := s.Store.Pool.Query(ctx, `
		SELECT a.id, a.applicant_id, a.student_name, a.position_id, p.title, a.screening_status
		FROM applications a
		JOIN positions p ON p.id = a.position_id
		WHERE a.campaign_id = $1
		ORDER BY a.id ASC
	`, campaignID)
	if err != nil {
		return nil, nil, nil, err
	}
	defer appRows.Close()

	var apps []domain.SchedApplication
	appIdx := map[string]int{}
	for appRows.Next() {
		var a domain.SchedApplication
		if err := appRows.Scan(&a.ID, &a.ApplicantID, &a.Applicant, &a.PositionID, &a.Position, &a.Status); err != nil {
			return nil, nil, nil, err
		}
		appIdx[a.ID] = len(apps)
		apps = append(apps, a)
	}
	if err := appRows.Err(); err != nil {
		return nil, nil, nil, err
	}

	if setup != nil {
		asRows, err := s.Store.Pool.Query(ctx, `SELECT application_id, slot_id FROM application_slots WHERE campaign_id = $1`, campaignID)
		if err != nil {
			return nil, nil, nil, err
		}
		defer asRows.Close()
		appSlots := map[string][]domain.SlotDTO{}
		for asRows.Next() {
			var aid, sid string
			if err := asRows.Scan(&aid, &sid); err != nil {
				return nil, nil, nil, err
			}
			if sl, ok := slotMap[sid]; ok {
				appSlots[aid] = append(appSlots[aid], sl)
			}
		}
		if err := asRows.Err(); err != nil {
			return nil, nil, nil, err
		}
		for aid, slots := range appSlots {
			if idx, ok := appIdx[aid]; ok {
				apps[idx].Availability = domain.MergeAvailability(setup.Date, slots)
			}
		}
	}

	// Interviewers from setup
	ivCatalogue, err := s.Store.LoadInterviewerCatalogue(ctx)
	if err != nil {
		return nil, nil, nil, err
	}
	ivName := map[string]string{}
	for _, iv := range ivCatalogue {
		ivName[iv.ID] = iv.Name
	}

	var interviewers []domain.SchedInterviewer
	if setup != nil {
		for _, iv := range setup.Interviewers {
			posSet := map[string]bool{}
			for _, pid := range iv.PositionIDs {
				posSet[pid] = true
			}
			var ivSlots []domain.SlotDTO
			for _, sid := range iv.SlotIDs {
				if sl, ok := slotMap[sid]; ok {
					ivSlots = append(ivSlots, sl)
				}
			}
			interviewers = append(interviewers, domain.SchedInterviewer{
				ID:           iv.ID,
				Name:         ivName[iv.ID],
				PositionIDs:  posSet,
				Availability: domain.MergeAvailability(setup.Date, ivSlots),
			})
		}
	}

	// Rooms from setup
	rmCatalogue, err := s.Store.LoadRoomCatalogue(ctx)
	if err != nil {
		return nil, nil, nil, err
	}
	rmName := map[string]string{}
	for _, r := range rmCatalogue {
		rmName[r.ID] = r.Name
	}

	var rooms []domain.SchedRoom
	if setup != nil {
		derivedWindows := domain.MergeAvailability(setup.Date, setup.Slots)
		for _, rid := range setup.SelectedRoomIDs {
			allAvail, err := s.Store.LoadRoomAvailability(ctx, rid)
			if err != nil {
				return nil, nil, nil, err
			}
			var windows []domain.TimeWindow
			for _, w := range allAvail {
				if w.Date == setup.Date {
					windows = append(windows, w)
				}
			}
			if len(windows) == 0 {
				windows = derivedWindows
			}
			rooms = append(rooms, domain.SchedRoom{
				ID:           rid,
				Name:         rmName[rid],
				Availability: windows,
			})
		}
	}

	return apps, interviewers, rooms, nil
}

func (s *Service) loadScheduleRecord(ctx context.Context, campaignID string) (scheduleRecord, []domain.WorkingAssignment, bool, error) {
	var rec scheduleRecord
	err := s.Store.Pool.QueryRow(ctx, `
		SELECT id, campaign_id, status, revision, stale, schedule_date, window_start, window_end, duration_minutes
		FROM schedules WHERE campaign_id = $1
	`, campaignID).Scan(
		&rec.ID, &rec.CampaignID, &rec.Status, &rec.Revision, &rec.Stale,
		&rec.Date, &rec.WindowStart, &rec.WindowEnd, &rec.DurationMinutes,
	)
	if errors.Is(err, pgx.ErrNoRows) {
		return scheduleRecord{}, nil, false, nil
	}
	if err != nil {
		return scheduleRecord{}, nil, false, err
	}

	rows, err := s.Store.Pool.Query(ctx, `
		SELECT sa.id, sa.application_id, a.applicant_id, a.student_name, a.position_id, p.title,
		       COALESCE(sa.interviewer_id, ''), COALESCE(u.name, ''),
		       COALESCE(sa.room_id, ''), COALESCE(r.name, ''),
		       sa.assign_date, COALESCE(sa.start_time, ''), COALESCE(sa.end_time, ''),
		       sa.status, COALESCE(sa.reason, ''), COALESCE(sa.generation_reason, '')
		FROM schedule_assignments sa
		JOIN applications a ON a.id = sa.application_id
		JOIN positions p ON p.id = a.position_id
		LEFT JOIN users u ON u.resource_id = sa.interviewer_id AND u.role = 'interviewer'
		LEFT JOIN rooms r ON r.id = sa.room_id
		WHERE sa.schedule_id = $1
		ORDER BY sa.sort_order ASC, sa.id ASC
	`, rec.ID)
	if err != nil {
		return scheduleRecord{}, nil, false, err
	}
	defer rows.Close()

	var assigns []domain.WorkingAssignment
	for rows.Next() {
		var w domain.WorkingAssignment
		if err := rows.Scan(
			&w.ID, &w.ApplicationID, &w.ApplicantID, &w.Applicant, &w.PositionID, &w.Position,
			&w.InterviewerID, &w.Interviewer, &w.RoomID, &w.Room,
			&w.Date, &w.Start, &w.End, &w.Status, &w.Reason, &w.GenerationReason,
		); err != nil {
			return scheduleRecord{}, nil, false, err
		}
		assigns = append(assigns, w)
	}
	return rec, assigns, true, rows.Err()
}

func toScheduleDTO(rec scheduleRecord, reviewed []domain.WorkingAssignment) domain.ScheduleDTO {
	out := make([]domain.AssignmentDTO, 0, len(reviewed))
	for _, r := range reviewed {
		dto := domain.AssignmentDTO{
			ID:            r.ID,
			ApplicationID: r.ApplicationID,
			ApplicantID:   r.ApplicantID,
			Applicant:     r.Applicant,
			PositionID:    r.PositionID,
			Position:      r.Position,
			Status:        r.Status,
			Conflicts:     r.Conflicts,
		}
		if dto.Conflicts == nil {
			dto.Conflicts = []domain.ConflictRefDTO{}
		}
		if r.InterviewerID != "" {
			v := r.InterviewerID
			dto.InterviewerID = &v
		}
		if r.Interviewer != "" {
			v := r.Interviewer
			dto.Interviewer = &v
		}
		if r.RoomID != "" {
			v := r.RoomID
			dto.RoomID = &v
		}
		if r.Room != "" {
			v := r.Room
			dto.Room = &v
		}
		if r.Start != "" {
			v := r.Start
			dto.Start = &v
		}
		if r.End != "" {
			v := r.End
			dto.End = &v
		}
		if r.Reason != "" {
			v := r.Reason
			dto.Reason = &v
		}
		out = append(out, dto)
	}
	return domain.ScheduleDTO{
		ID:              rec.ID,
		CampaignID:      rec.CampaignID,
		Status:          rec.Status,
		Revision:        rec.Revision,
		Stale:           rec.Stale,
		Date:            rec.Date,
		WindowStart:     rec.WindowStart,
		WindowEnd:       rec.WindowEnd,
		DurationMinutes: rec.DurationMinutes,
		Assignments:     out,
	}
}

func (s *Service) inspectCampaignSchedule(ctx context.Context, campaignID string) (scheduleRecord, domain.ReviewResult, bool, error) {
	c, _, ok, err := s.Store.LoadCampaign(ctx, campaignID)
	if err != nil {
		return scheduleRecord{}, domain.ReviewResult{}, false, err
	}
	if !ok {
		return scheduleRecord{}, domain.ReviewResult{}, false, domain.NewNotFound("Campaign not found.")
	}
	rec, assigns, hasSched, err := s.loadScheduleRecord(ctx, campaignID)
	if err != nil || !hasSched {
		return rec, domain.ReviewResult{}, hasSched, err
	}
	setup, err := s.Store.LoadSetup(ctx, campaignID)
	if err != nil {
		return rec, domain.ReviewResult{}, true, err
	}
	apps, interviewers, rooms, err := s.loadScheduleResources(ctx, campaignID, setup)
	if err != nil {
		return rec, domain.ReviewResult{}, true, err
	}
	extOccupied, err := s.Store.LoadCrossCampaignOccupied(ctx, campaignID)
	if err != nil {
		return rec, domain.ReviewResult{}, true, err
	}
	today, err := s.Store.GetToday(ctx, s.DefaultDate)
	if err != nil {
		return rec, domain.ReviewResult{}, true, err
	}
	closed := c.ClosesAt != nil && today > *c.ClosesAt
	rev := domain.ReviewSchedule(
		rec.Date, rec.WindowStart, rec.WindowEnd, rec.DurationMinutes,
		rec.Stale, rec.Status == "CONFIRMED", closed,
		apps, interviewers, rooms, assigns, extOccupied,
	)
	return rec, rev, true, nil
}

func (s *Service) GetSchedule(ctx context.Context, campaignID string) (domain.ScheduleDTO, error) {
	rec, rev, hasSched, err := s.inspectCampaignSchedule(ctx, campaignID)
	if err != nil {
		return domain.ScheduleDTO{}, err
	}
	if !hasSched {
		return domain.ScheduleDTO{}, domain.NewNotFound("No schedule exists for this campaign.")
	}
	return toScheduleDTO(rec, rev.Assignments), nil
}

type GenerateScheduleInput struct {
	Date            string `json:"date"`
	WindowStart     string `json:"windowStart"`
	WindowEnd       string `json:"windowEnd"`
	DurationMinutes int    `json:"durationMinutes"`
}

func (s *Service) GenerateSchedule(ctx context.Context, campaignID string, in GenerateScheduleInput) (domain.ScheduleDTO, error) {
	c, _, ok, err := s.Store.LoadCampaign(ctx, campaignID)
	if err != nil {
		return domain.ScheduleDTO{}, err
	}
	if !ok {
		return domain.ScheduleDTO{}, domain.NewNotFound("Campaign not found.")
	}
	if c.Locked {
		return domain.ScheduleDTO{}, domain.NewConflict("STATE_CONFLICT", "Schedule is already confirmed and locked.", nil)
	}

	setup, err := s.Store.LoadSetup(ctx, campaignID)
	if err != nil {
		return domain.ScheduleDTO{}, err
	}

	fields := map[string]string{}
	if !domain.IsValidDuration(in.DurationMinutes) {
		fields["durationMinutes"] = "Choose 15, 20, or 30 minutes."
	} else if setup != nil && in.DurationMinutes != setup.DurationMinutes {
		fields["durationMinutes"] = "Duration must match the campaign interview setup."
	}
	if !domain.IsValidDate(in.Date) {
		fields["date"] = "Enter a valid date (YYYY-MM-DD)."
	} else {
		if c.ClosesAt != nil && in.Date <= *c.ClosesAt {
			fields["date"] = "Interview date must be after application closing date."
		}
		if setup != nil && in.Date != setup.Date {
			fields["date"] = "Date must match the campaign interview setup."
		}
	}
	wsMin, okWS := domain.ParseMinute(in.WindowStart)
	weMin, okWE := domain.ParseMinute(in.WindowEnd)
	if !okWS {
		fields["windowStart"] = "Use HH:mm format."
	}
	if !okWE {
		fields["windowEnd"] = "Use HH:mm format."
	}
	if okWS && okWE && domain.IsValidDuration(in.DurationMinutes) && weMin-wsMin < in.DurationMinutes {
		fields["windowEnd"] = "Window must be at least one slot long."
	}
	if len(fields) > 0 {
		return domain.ScheduleDTO{}, domain.NewValidationError("Please correct the highlighted fields.", fields)
	}
	if setup == nil {
		return domain.ScheduleDTO{}, domain.NewConflict("STATE_CONFLICT", "Configure interview setup before generating a schedule.", nil)
	}

	apps, interviewers, rooms, err := s.loadScheduleResources(ctx, campaignID, setup)
	if err != nil {
		return domain.ScheduleDTO{}, err
	}
	shortlisted := 0
	for _, a := range apps {
		if a.Status == "SHORTLISTED" {
			shortlisted++
		}
	}
	if shortlisted == 0 {
		return domain.ScheduleDTO{}, domain.NewConflict("STATE_CONFLICT", "No shortlisted applications available to schedule.", nil)
	}

	extOccupied, err := s.Store.LoadCrossCampaignOccupied(ctx, campaignID)
	if err != nil {
		return domain.ScheduleDTO{}, err
	}

	existingRec, _, hasSched, err := s.loadScheduleRecord(ctx, campaignID)
	if err != nil {
		return domain.ScheduleDTO{}, err
	}

	schedID := "S01"
	idPrefix := ""
	nextRev := 1
	if hasSched {
		schedID = existingRec.ID
		nextRev = existingRec.Revision + 1
		if schedID != "S01" {
			idPrefix = schedID
		}
	} else if campaignID != "recruitment-2026" {
		schedID = s.newID("S")
		idPrefix = schedID
	}

	generated := domain.GenerateSchedule(
		in.Date, in.WindowStart, in.WindowEnd, in.DurationMinutes,
		setup.Slots, apps, interviewers, rooms, extOccupied, idPrefix,
	)

	tx, err := s.Store.Pool.Begin(ctx)
	if err != nil {
		return domain.ScheduleDTO{}, err
	}
	defer tx.Rollback(ctx)

	if hasSched {
		if _, err := tx.Exec(ctx, `
			UPDATE schedules
			SET revision=$2, stale=FALSE, schedule_date=$3, window_start=$4, window_end=$5, duration_minutes=$6, updated_at=NOW()
			WHERE id=$1
		`, schedID, nextRev, in.Date, in.WindowStart, in.WindowEnd, in.DurationMinutes); err != nil {
			return domain.ScheduleDTO{}, err
		}
		if _, err := tx.Exec(ctx, `DELETE FROM schedule_assignments WHERE schedule_id=$1`, schedID); err != nil {
			return domain.ScheduleDTO{}, err
		}
	} else {
		if _, err := tx.Exec(ctx, `
			INSERT INTO schedules (id, campaign_id, status, revision, stale, schedule_date, window_start, window_end, duration_minutes)
			VALUES ($1,$2,'DRAFT',$3,FALSE,$4,$5,$6,$7)
		`, schedID, campaignID, nextRev, in.Date, in.WindowStart, in.WindowEnd, in.DurationMinutes); err != nil {
			return domain.ScheduleDTO{}, err
		}
	}

	for i, row := range generated {
		var ivID, rmID, st, en, reason *string
		if row.InterviewerID != "" {
			v := row.InterviewerID
			ivID = &v
		}
		if row.RoomID != "" {
			v := row.RoomID
			rmID = &v
		}
		if row.Start != "" {
			v := row.Start
			st = &v
		}
		if row.End != "" {
			v := row.End
			en = &v
		}
		if row.Reason != "" {
			v := row.Reason
			reason = &v
		}
		if _, err := tx.Exec(ctx, `
			INSERT INTO schedule_assignments (id, schedule_id, application_id, interviewer_id, room_id, assign_date, start_time, end_time, status, reason, sort_order)
			VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
		`, row.ID, schedID, row.ApplicationID, ivID, rmID, row.Date, st, en, row.Status, reason, i); err != nil {
			return domain.ScheduleDTO{}, err
		}
	}

	if err := tx.Commit(ctx); err != nil {
		return domain.ScheduleDTO{}, err
	}
	return s.GetSchedule(ctx, campaignID)
}

type EditAssignmentInput struct {
	Start         string `json:"start"`
	InterviewerID string `json:"interviewerId"`
	RoomID        string `json:"roomId"`
}

func (s *Service) EditAssignment(ctx context.Context, scheduleID, assignmentID string, in EditAssignmentInput) (domain.ScheduleDTO, error) {
	var campaignID, schedStatus string
	var stale bool
	var duration int
	err := s.Store.Pool.QueryRow(ctx, `
		SELECT campaign_id, status, stale, duration_minutes FROM schedules WHERE id = $1
	`, scheduleID).Scan(&campaignID, &schedStatus, &stale, &duration)
	if errors.Is(err, pgx.ErrNoRows) {
		return domain.ScheduleDTO{}, domain.NewNotFound("Schedule not found.")
	}
	if err != nil {
		return domain.ScheduleDTO{}, err
	}
	if schedStatus == "CONFIRMED" || stale {
		return domain.ScheduleDTO{}, domain.NewConflict("STATE_CONFLICT", "Cannot edit a confirmed or stale schedule.", nil)
	}

	var exists int
	if err := s.Store.Pool.QueryRow(ctx, `SELECT COUNT(*) FROM schedule_assignments WHERE id = $1 AND schedule_id = $2`, assignmentID, scheduleID).Scan(&exists); err != nil {
		return domain.ScheduleDTO{}, err
	}
	if exists == 0 {
		return domain.ScheduleDTO{}, domain.NewNotFound("Assignment not found.")
	}

	fields := map[string]string{}
	startMin, okS := domain.ParseMinute(in.Start)
	if !okS {
		fields["start"] = "Use HH:mm time format."
	} else if startMin+duration >= 24*60 {
		fields["start"] = "Interview interval must end before 24:00."
	}
	ivCat, err := s.Store.LoadInterviewerCatalogue(ctx)
	if err != nil {
		return domain.ScheduleDTO{}, err
	}
	validIV := false
	for _, iv := range ivCat {
		if iv.ID == in.InterviewerID {
			validIV = true
			break
		}
	}
	if !validIV {
		fields["interviewerId"] = "Unknown interviewer ID."
	}
	rmCat, err := s.Store.LoadRoomCatalogue(ctx)
	if err != nil {
		return domain.ScheduleDTO{}, err
	}
	validRM := false
	for _, rm := range rmCat {
		if rm.ID == in.RoomID {
			validRM = true
			break
		}
	}
	if !validRM {
		fields["roomId"] = "Unknown room ID."
	}
	if len(fields) > 0 {
		return domain.ScheduleDTO{}, domain.NewValidationError("Please correct the highlighted fields.", fields)
	}

	endStr := domain.FormatMinute(startMin + duration)

	tx, err := s.Store.Pool.Begin(ctx)
	if err != nil {
		return domain.ScheduleDTO{}, err
	}
	defer tx.Rollback(ctx)

	var curStatus string
	var curStale bool
	if err := tx.QueryRow(ctx, `SELECT status, stale FROM schedules WHERE id = $1 FOR UPDATE`, scheduleID).Scan(&curStatus, &curStale); err != nil {
		return domain.ScheduleDTO{}, err
	}
	if curStatus == "CONFIRMED" || curStale {
		return domain.ScheduleDTO{}, domain.NewConflict("STATE_CONFLICT", "Cannot edit a confirmed or stale schedule.", nil)
	}

	if _, err := tx.Exec(ctx, `
		UPDATE schedule_assignments
		SET start_time = $2, end_time = $3, interviewer_id = $4, room_id = $5, reason = NULL, generation_reason = NULL
		WHERE id = $1
	`, assignmentID, in.Start, endStr, in.InterviewerID, in.RoomID); err != nil {
		return domain.ScheduleDTO{}, err
	}
	if _, err := tx.Exec(ctx, `
		UPDATE schedules SET revision = revision + 1, updated_at = NOW() WHERE id = $1
	`, scheduleID); err != nil {
		return domain.ScheduleDTO{}, err
	}

	// Revalidate all rows (R6) inside the same transaction
	c, _, _, err := s.Store.LoadCampaign(ctx, campaignID)
	if err != nil {
		return domain.ScheduleDTO{}, err
	}
	setup, err := s.Store.LoadSetup(ctx, campaignID)
	if err != nil {
		return domain.ScheduleDTO{}, err
	}
	apps, interviewers, rooms, err := s.loadScheduleResources(ctx, campaignID, setup)
	if err != nil {
		return domain.ScheduleDTO{}, err
	}
	extOccupied, err := s.Store.LoadCrossCampaignOccupied(ctx, campaignID)
	if err != nil {
		return domain.ScheduleDTO{}, err
	}
	today, err := s.Store.GetToday(ctx, s.DefaultDate)
	if err != nil {
		return domain.ScheduleDTO{}, err
	}
	var rec scheduleRecord
	if err := tx.QueryRow(ctx, `
		SELECT id, campaign_id, status, revision, stale, schedule_date, window_start, window_end, duration_minutes
		FROM schedules WHERE id = $1
	`, scheduleID).Scan(&rec.ID, &rec.CampaignID, &rec.Status, &rec.Revision, &rec.Stale, &rec.Date, &rec.WindowStart, &rec.WindowEnd, &rec.DurationMinutes); err != nil {
		return domain.ScheduleDTO{}, err
	}
	aRows, err := tx.Query(ctx, `
		SELECT sa.id, sa.application_id, a.applicant_id, a.student_name, a.position_id, p.title,
		       COALESCE(sa.interviewer_id, ''), COALESCE(u.name, ''),
		       COALESCE(sa.room_id, ''), COALESCE(r.name, ''),
		       sa.assign_date, COALESCE(sa.start_time, ''), COALESCE(sa.end_time, ''),
		       sa.status, COALESCE(sa.reason, ''), COALESCE(sa.generation_reason, '')
		FROM schedule_assignments sa
		JOIN applications a ON a.id = sa.application_id
		JOIN positions p ON p.id = a.position_id
		LEFT JOIN users u ON u.resource_id = sa.interviewer_id AND u.role = 'interviewer'
		LEFT JOIN rooms r ON r.id = sa.room_id
		WHERE sa.schedule_id = $1
		ORDER BY sa.sort_order ASC, sa.id ASC
	`, scheduleID)
	if err != nil {
		return domain.ScheduleDTO{}, err
	}
	var assigns []domain.WorkingAssignment
	for aRows.Next() {
		var w domain.WorkingAssignment
		if err := aRows.Scan(
			&w.ID, &w.ApplicationID, &w.ApplicantID, &w.Applicant, &w.PositionID, &w.Position,
			&w.InterviewerID, &w.Interviewer, &w.RoomID, &w.Room,
			&w.Date, &w.Start, &w.End, &w.Status, &w.Reason, &w.GenerationReason,
		); err != nil {
			aRows.Close()
			return domain.ScheduleDTO{}, err
		}
		assigns = append(assigns, w)
	}
	aRows.Close()
	if err := aRows.Err(); err != nil {
		return domain.ScheduleDTO{}, err
	}

	closed := c.ClosesAt != nil && today > *c.ClosesAt
	rev := domain.ReviewSchedule(
		rec.Date, rec.WindowStart, rec.WindowEnd, rec.DurationMinutes,
		rec.Stale, false, closed,
		apps, interviewers, rooms, assigns, extOccupied,
	)
	for _, r := range rev.Assignments {
		var reason *string
		if r.Reason != "" {
			v := r.Reason
			reason = &v
		}
		if _, err := tx.Exec(ctx, `UPDATE schedule_assignments SET status = $2, reason = $3 WHERE id = $1`, r.ID, r.Status, reason); err != nil {
			return domain.ScheduleDTO{}, err
		}
	}
	if err := tx.Commit(ctx); err != nil {
		return domain.ScheduleDTO{}, err
	}
	return toScheduleDTO(rec, rev.Assignments), nil
}

func (s *Service) SaveScheduleDraft(ctx context.Context, campaignID string) (domain.ScheduleDTO, error) {
	rec, rev, hasSched, err := s.inspectCampaignSchedule(ctx, campaignID)
	if err != nil {
		return domain.ScheduleDTO{}, err
	}
	if !hasSched {
		return domain.ScheduleDTO{}, domain.NewNotFound("No schedule exists for this campaign.")
	}
	if rec.Status == "CONFIRMED" || rec.Stale {
		return domain.ScheduleDTO{}, domain.NewConflict("STATE_CONFLICT", "Cannot save a confirmed or stale schedule.", nil)
	}
	return toScheduleDTO(rec, rev.Assignments), nil
}

// ConfirmSchedule enforces R7 atomically inside a transaction.
func (s *Service) ConfirmSchedule(ctx context.Context, campaignID string, expectedRevision int) (domain.ScheduleDTO, error) {
	if expectedRevision < 1 {
		return domain.ScheduleDTO{}, domain.NewValidationError("Please correct the highlighted fields.", map[string]string{
			"revision": "Enter a positive integer revision.",
		})
	}

	rec, rev, hasSched, err := s.inspectCampaignSchedule(ctx, campaignID)
	if err != nil {
		return domain.ScheduleDTO{}, err
	}
	if !hasSched {
		return domain.ScheduleDTO{}, domain.NewNotFound("No schedule exists for this campaign.")
	}
	if rec.Status == "CONFIRMED" {
		return domain.ScheduleDTO{}, domain.NewConflict("STATE_CONFLICT", "Schedule is already confirmed.", nil)
	}
	if rec.Revision != expectedRevision {
		return domain.ScheduleDTO{}, domain.NewConflict(
			"STATE_CONFLICT",
			"Schedule has changed since you last reviewed it.",
			map[string]any{"currentSchedule": toScheduleDTO(rec, rev.Assignments)},
		)
	}
	if !rev.Allowed {
		return domain.ScheduleDTO{}, domain.NewConflict(
			"STATE_CONFLICT",
			"The schedule is not ready to confirm.",
			map[string]any{"blockers": rev.Blockers},
		)
	}

	tx, err := s.Store.Pool.Begin(ctx)
	if err != nil {
		return domain.ScheduleDTO{}, err
	}
	defer tx.Rollback(ctx)

	// Serialize cross-campaign schedule confirmations to eliminate TOCTOU overlap races (R7)
	if _, err := tx.Exec(ctx, `SELECT pg_advisory_xact_lock(420001)`); err != nil {
		return domain.ScheduleDTO{}, err
	}

	var currentStatus string
	var currentRev int
	if err := tx.QueryRow(ctx, `SELECT status, revision FROM schedules WHERE id = $1 FOR UPDATE`, rec.ID).Scan(&currentStatus, &currentRev); err != nil {
		return domain.ScheduleDTO{}, err
	}
	if currentStatus == "CONFIRMED" {
		return domain.ScheduleDTO{}, domain.NewConflict("STATE_CONFLICT", "Schedule is already confirmed.", nil)
	}
	if currentRev != expectedRevision {
		return domain.ScheduleDTO{}, domain.NewConflict("STATE_CONFLICT", "Schedule revision changed concurrently.", nil)
	}

	// Re-check cross-campaign confirmed occupancy inside the advisory-locked transaction
	extRows, err := tx.Query(ctx, `
		SELECT sa.id, sa.application_id, a.applicant_id, COALESCE(sa.interviewer_id, ''), COALESCE(sa.room_id, ''),
		       sa.assign_date, COALESCE(sa.start_time, ''), COALESCE(sa.end_time, '')
		FROM schedule_assignments sa
		JOIN schedules sc ON sc.id = sa.schedule_id
		JOIN applications a ON a.id = sa.application_id
		WHERE sc.status = 'CONFIRMED' AND sc.campaign_id <> $1 AND sa.start_time IS NOT NULL AND sa.end_time IS NOT NULL
	`, campaignID)
	if err != nil {
		return domain.ScheduleDTO{}, err
	}
	var lockedExt []domain.OccupiedInterval
	for extRows.Next() {
		var o domain.OccupiedInterval
		if err := extRows.Scan(&o.ID, &o.ApplicationID, &o.ApplicantID, &o.InterviewerID, &o.RoomID, &o.Date, &o.Start, &o.End); err != nil {
			extRows.Close()
			return domain.ScheduleDTO{}, err
		}
		lockedExt = append(lockedExt, o)
	}
	extRows.Close()
	if err := extRows.Err(); err != nil {
		return domain.ScheduleDTO{}, err
	}
	if len(lockedExt) > 0 {
		setup, err := s.Store.LoadSetup(ctx, campaignID)
		if err != nil {
			return domain.ScheduleDTO{}, err
		}
		apps, interviewers, rooms, err := s.loadScheduleResources(ctx, campaignID, setup)
		if err != nil {
			return domain.ScheduleDTO{}, err
		}
		c, _, _, err := s.Store.LoadCampaign(ctx, campaignID)
		if err != nil {
			return domain.ScheduleDTO{}, err
		}
		today, err := s.Store.GetToday(ctx, s.DefaultDate)
		if err != nil {
			return domain.ScheduleDTO{}, err
		}
		recheck := domain.ReviewSchedule(
			rec.Date, rec.WindowStart, rec.WindowEnd, rec.DurationMinutes,
			rec.Stale, false, c.ClosesAt != nil && today > *c.ClosesAt,
			apps, interviewers, rooms, rev.Assignments, lockedExt,
		)
		if !recheck.Allowed {
			return domain.ScheduleDTO{}, domain.NewConflict(
				"STATE_CONFLICT",
				"The schedule is not ready to confirm.",
				map[string]any{"blockers": recheck.Blockers},
			)
		}
	}

	if _, err := tx.Exec(ctx, `UPDATE schedules SET status = 'CONFIRMED', updated_at = NOW() WHERE id = $1`, rec.ID); err != nil {
		return domain.ScheduleDTO{}, err
	}
	if _, err := tx.Exec(ctx, `UPDATE schedule_assignments SET status = 'CONFIRMED', reason = NULL WHERE schedule_id = $1`, rec.ID); err != nil {
		return domain.ScheduleDTO{}, err
	}
	if err := tx.Commit(ctx); err != nil {
		return domain.ScheduleDTO{}, err
	}

	return s.GetSchedule(ctx, campaignID)
}

func (s *Service) ExportScheduleCSV(ctx context.Context, campaignID string) ([]byte, error) {
	sched, err := s.GetSchedule(ctx, campaignID)
	if err != nil {
		return nil, err
	}
	var buf bytes.Buffer
	w := csv.NewWriter(&buf)
	_ = w.Write([]string{"applicationId", "applicant", "position", "date", "start", "end", "interviewer", "room", "status"})

	rows := append([]domain.AssignmentDTO{}, sched.Assignments...)
	sort.SliceStable(rows, func(i, j int) bool { return rows[i].ApplicationID < rows[j].ApplicationID })

	deref := func(p *string) string {
		if p == nil {
			return ""
		}
		return *p
	}
	for _, r := range rows {
		_ = w.Write([]string{
			domain.SanitizeCSVCell(r.ApplicationID),
			domain.SanitizeCSVCell(r.Applicant),
			domain.SanitizeCSVCell(r.Position),
			domain.SanitizeCSVCell(sched.Date),
			domain.SanitizeCSVCell(deref(r.Start)),
			domain.SanitizeCSVCell(deref(r.End)),
			domain.SanitizeCSVCell(deref(r.Interviewer)),
			domain.SanitizeCSVCell(deref(r.Room)),
			domain.SanitizeCSVCell(r.Status),
		})
	}
	w.Flush()
	return buf.Bytes(), nil
}
