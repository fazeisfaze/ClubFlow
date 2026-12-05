package service

import (
	"context"
	"errors"

	"clubflow/server/internal/domain"
	"github.com/jackc/pgx/v5"
)

func (s *Service) GetPublishedCampaign(ctx context.Context) (*domain.PublicCampaignDTO, error) {
	c, ok, err := s.Store.LoadDiscoverableCampaign(ctx)
	if err != nil || !ok {
		return nil, err
	}
	today, err := s.Store.GetToday(ctx, s.DefaultDate)
	if err != nil {
		return nil, err
	}
	opens := ""
	if c.OpensAt != nil {
		opens = *c.OpensAt
	}
	closes := ""
	if c.ClosesAt != nil {
		closes = *c.ClosesAt
	}
	accepting := !c.Locked && opens != "" && closes != "" && today >= opens && today <= closes
	return &domain.PublicCampaignDTO{
		ID:                    c.ID,
		Name:                  c.Name,
		Club:                  c.Club,
		Description:           c.Description,
		OpensAt:               opens,
		ClosesAt:              closes,
		Instructions:          c.Instructions,
		AcceptingApplications: accepting,
		Departments:           c.Departments,
	}, nil
}

func (s *Service) GetCampaign(ctx context.Context, campaignID string) (domain.ExecutiveCampaignDTO, error) {
	c, _, ok, err := s.Store.LoadCampaign(ctx, campaignID)
	if err != nil {
		return domain.ExecutiveCampaignDTO{}, err
	}
	if !ok {
		return domain.ExecutiveCampaignDTO{}, domain.NewNotFound("Campaign not found.")
	}
	return c, nil
}

func (s *Service) CreateCampaign(ctx context.Context, in domain.CampaignWriteInput) (domain.ExecutiveCampaignDTO, error) {
	fields := domain.ValidateCampaignDraft(in, nil, nil, "")
	for di, d := range in.Departments {
		if d.ID != "" {
			fields["departments["+itoa(di)+"].id"] = "Omit ID for a new department."
		}
		for pi, p := range d.Positions {
			if p.ID != "" {
				fields["departments["+itoa(di)+"].positions["+itoa(pi)+"].id"] = "Omit ID for a new position."
			}
		}
	}
	if len(fields) > 0 {
		return domain.ExecutiveCampaignDTO{}, domain.NewValidationError("Please correct the highlighted fields.", fields)
	}

	campaignID := s.nextSeqID(ctx, "campaigns", "camp", 0)
	tx, err := s.Store.Pool.Begin(ctx)
	if err != nil {
		return domain.ExecutiveCampaignDTO{}, err
	}
	defer tx.Rollback(ctx)

	if _, err := tx.Exec(ctx, `
		INSERT INTO campaigns (id, name, club, description, opens_at, closes_at, instructions, state, is_discoverable)
		VALUES ($1,$2,$3,$4,$5,$6,$7,'Draft',FALSE)
	`, campaignID, in.Name, in.Club, in.Description, in.OpensAt, in.ClosesAt, in.Instructions); err != nil {
		return domain.ExecutiveCampaignDTO{}, err
	}

	var deptBase, posBase int
	_ = tx.QueryRow(ctx, `SELECT COUNT(*) FROM departments`).Scan(&deptBase)
	_ = tx.QueryRow(ctx, `SELECT COUNT(*) FROM positions`).Scan(&posBase)
	posOffset := 0

	for di, d := range in.Departments {
		deptID := "dept-" + itoa(deptBase+di+1)
		if _, err := tx.Exec(ctx, `
			INSERT INTO departments (id, campaign_id, name, sort_order) VALUES ($1,$2,$3,$4)
		`, deptID, campaignID, d.Name, di); err != nil {
			return domain.ExecutiveCampaignDTO{}, err
		}
		for pi, p := range d.Positions {
			posOffset++
			posID := "pos-" + itoa(posBase+posOffset)
			if _, err := tx.Exec(ctx, `
				INSERT INTO positions (id, department_id, campaign_id, title, description, requirements, quota, sort_order)
				VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
			`, posID, deptID, campaignID, p.Title, p.Description, p.Requirements, p.Quota, pi); err != nil {
				return domain.ExecutiveCampaignDTO{}, err
			}
		}
	}

	if err := tx.Commit(ctx); err != nil {
		return domain.ExecutiveCampaignDTO{}, err
	}
	return s.GetCampaign(ctx, campaignID)
}

func (s *Service) UpdateCampaign(ctx context.Context, campaignID string, in domain.CampaignWriteInput) (domain.ExecutiveCampaignDTO, error) {
	existing, _, ok, err := s.Store.LoadCampaign(ctx, campaignID)
	if err != nil {
		return domain.ExecutiveCampaignDTO{}, err
	}
	if !ok {
		return domain.ExecutiveCampaignDTO{}, domain.NewNotFound("Campaign not found.")
	}
	if existing.Locked || existing.State == "Published" {
		return domain.ExecutiveCampaignDTO{}, domain.NewConflict("STATE_CONFLICT", "Published or locked campaigns cannot be edited.", nil)
	}

	existingDeptIDs := map[string]bool{}
	existingPosToDept := map[string]string{}
	for _, d := range existing.Departments {
		existingDeptIDs[d.ID] = true
		for _, p := range d.Positions {
			existingPosToDept[p.ID] = d.ID
		}
	}
	setup, err := s.Store.LoadSetup(ctx, campaignID)
	if err != nil {
		return domain.ExecutiveCampaignDTO{}, err
	}
	savedSetupDate := ""
	if setup != nil {
		savedSetupDate = setup.Date
	}

	fields := domain.ValidateCampaignDraft(in, existingDeptIDs, existingPosToDept, savedSetupDate)
	if len(fields) > 0 {
		return domain.ExecutiveCampaignDTO{}, domain.NewValidationError("Please correct the highlighted fields.", fields)
	}

	// Check if any removed position is referenced by applications or setup
	keepPos := map[string]bool{}
	for _, d := range in.Departments {
		for _, p := range d.Positions {
			if p.ID != "" {
				keepPos[p.ID] = true
			}
		}
	}
	for oldPosID := range existingPosToDept {
		if !keepPos[oldPosID] {
			var refCount int
			if err := s.Store.Pool.QueryRow(ctx, `
				SELECT (SELECT COUNT(*) FROM applications WHERE position_id = $1) +
				       (SELECT COUNT(*) FROM setup_interviewer_positions WHERE position_id = $1)
			`, oldPosID).Scan(&refCount); err != nil {
				return domain.ExecutiveCampaignDTO{}, err
			}
			if refCount > 0 {
				return domain.ExecutiveCampaignDTO{}, domain.NewConflict("STATE_CONFLICT", "Cannot remove a position referenced by applications or interview setup.", nil)
			}
		}
	}

	tx, err := s.Store.Pool.Begin(ctx)
	if err != nil {
		return domain.ExecutiveCampaignDTO{}, err
	}
	defer tx.Rollback(ctx)

	if _, err := tx.Exec(ctx, `
		UPDATE campaigns
		SET name=$2, club=$3, description=$4, opens_at=$5, closes_at=$6, instructions=$7, updated_at=NOW()
		WHERE id=$1
	`, campaignID, in.Name, in.Club, in.Description, in.OpensAt, in.ClosesAt, in.Instructions); err != nil {
		return domain.ExecutiveCampaignDTO{}, err
	}

	keepDepts := map[string]bool{}
	for di, d := range in.Departments {
		deptID := d.ID
		if deptID == "" {
			deptID = s.newID("dept")
			if _, err := tx.Exec(ctx, `INSERT INTO departments (id, campaign_id, name, sort_order) VALUES ($1,$2,$3,$4)`,
				deptID, campaignID, d.Name, di); err != nil {
				return domain.ExecutiveCampaignDTO{}, err
			}
		} else {
			if _, err := tx.Exec(ctx, `UPDATE departments SET name=$2, sort_order=$3 WHERE id=$1`, deptID, d.Name, di); err != nil {
				return domain.ExecutiveCampaignDTO{}, err
			}
		}
		keepDepts[deptID] = true

		for pi, p := range d.Positions {
			posID := p.ID
			if posID == "" {
				posID = s.newID("pos")
				if _, err := tx.Exec(ctx, `
					INSERT INTO positions (id, department_id, campaign_id, title, description, requirements, quota, sort_order)
					VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
				`, posID, deptID, campaignID, p.Title, p.Description, p.Requirements, p.Quota, pi); err != nil {
					return domain.ExecutiveCampaignDTO{}, err
				}
			} else {
				if _, err := tx.Exec(ctx, `
					UPDATE positions SET title=$2, description=$3, requirements=$4, quota=$5, sort_order=$6 WHERE id=$1
				`, posID, p.Title, p.Description, p.Requirements, p.Quota, pi); err != nil {
					return domain.ExecutiveCampaignDTO{}, err
				}
			}
			keepPos[posID] = true
		}
	}

	// Delete removed positions then departments
	for oldPosID := range existingPosToDept {
		if !keepPos[oldPosID] {
			if _, err := tx.Exec(ctx, `DELETE FROM positions WHERE id=$1`, oldPosID); err != nil {
				return domain.ExecutiveCampaignDTO{}, err
			}
		}
	}
	for oldDeptID := range existingDeptIDs {
		if !keepDepts[oldDeptID] {
			if _, err := tx.Exec(ctx, `DELETE FROM departments WHERE id=$1`, oldDeptID); err != nil {
				return domain.ExecutiveCampaignDTO{}, err
			}
		}
	}

	if err := tx.Commit(ctx); err != nil {
		return domain.ExecutiveCampaignDTO{}, err
	}
	return s.GetCampaign(ctx, campaignID)
}

func (s *Service) PublishCampaign(ctx context.Context, campaignID string) (domain.ExecutiveCampaignDTO, error) {
	c, _, ok, err := s.Store.LoadCampaign(ctx, campaignID)
	if err != nil {
		return domain.ExecutiveCampaignDTO{}, err
	}
	if !ok {
		return domain.ExecutiveCampaignDTO{}, domain.NewNotFound("Campaign not found.")
	}
	if c.Locked || c.State == "Published" {
		return domain.ExecutiveCampaignDTO{}, domain.NewConflict("STATE_CONFLICT", "Campaign is already published or locked.", nil)
	}

	setup, err := s.Store.LoadSetup(ctx, campaignID)
	if err != nil {
		return domain.ExecutiveCampaignDTO{}, err
	}
	savedSetupDate := ""
	if setup != nil {
		savedSetupDate = setup.Date
	}

	// R1 validation
	if fields := domain.ValidateCampaignPublish(c, savedSetupDate); len(fields) > 0 {
		return domain.ExecutiveCampaignDTO{}, domain.NewValidationError("Please correct the highlighted fields.", fields)
	}

	today, err := s.Store.GetToday(ctx, s.DefaultDate)
	if err != nil {
		return domain.ExecutiveCampaignDTO{}, err
	}

	// Guard: another discoverable published campaign whose window has not ended
	other, hasOther, err := s.Store.LoadDiscoverableCampaign(ctx)
	if err != nil {
		return domain.ExecutiveCampaignDTO{}, err
	}
	if hasOther && other.ID != campaignID && other.ClosesAt != nil && today <= *other.ClosesAt {
		return domain.ExecutiveCampaignDTO{}, domain.NewConflict("STATE_CONFLICT", "Another published campaign is still active or scheduled to open.", nil)
	}

	tx, err := s.Store.Pool.Begin(ctx)
	if err != nil {
		return domain.ExecutiveCampaignDTO{}, err
	}
	defer tx.Rollback(ctx)

	if _, err := tx.Exec(ctx, `UPDATE campaigns SET is_discoverable = FALSE WHERE is_discoverable = TRUE`); err != nil {
		return domain.ExecutiveCampaignDTO{}, err
	}
	if _, err := tx.Exec(ctx, `UPDATE campaigns SET state = 'Published', is_discoverable = TRUE, updated_at = NOW() WHERE id = $1`, campaignID); err != nil {
		return domain.ExecutiveCampaignDTO{}, err
	}
	if err := tx.Commit(ctx); err != nil {
		return domain.ExecutiveCampaignDTO{}, err
	}
	return s.GetCampaign(ctx, campaignID)
}

func (s *Service) DemoCloseApplications(ctx context.Context, campaignID string) (string, error) {
	c, isDiscoverable, ok, err := s.Store.LoadCampaign(ctx, campaignID)
	if err != nil {
		return "", err
	}
	if !ok {
		return "", domain.NewNotFound("Campaign not found.")
	}
	if c.State != "Published" || !isDiscoverable || c.Locked || c.OpensAt == nil || c.ClosesAt == nil {
		return "", domain.NewConflict("STATE_CONFLICT", "Campaign must be the active published unlocked campaign.", nil)
	}
	today, err := s.Store.GetToday(ctx, s.DefaultDate)
	if err != nil {
		return "", err
	}
	if today < *c.OpensAt {
		return "", domain.NewConflict("STATE_CONFLICT", "Campaign has not opened yet.", nil)
	}
	target := domain.NextDay(*c.ClosesAt)
	if target > today {
		today = target
		if err := s.Store.SetToday(ctx, today); err != nil {
			return "", err
		}
	}
	return today, nil
}

func (s *Service) DemoCompleteInterviews(ctx context.Context, campaignID string) (string, error) {
	_, _, ok, err := s.Store.LoadCampaign(ctx, campaignID)
	if err != nil {
		return "", err
	}
	if !ok {
		return "", domain.NewNotFound("Campaign not found.")
	}
	var schedStatus, schedDate string
	err = s.Store.Pool.QueryRow(ctx, `SELECT status, schedule_date FROM schedules WHERE campaign_id = $1`, campaignID).Scan(&schedStatus, &schedDate)
	if errors.Is(err, pgx.ErrNoRows) || schedStatus != "CONFIRMED" {
		return "", domain.NewConflict("STATE_CONFLICT", "Campaign schedule must be confirmed before completing interviews.", nil)
	}
	if err != nil {
		return "", err
	}
	today, err := s.Store.GetToday(ctx, s.DefaultDate)
	if err != nil {
		return "", err
	}
	target := domain.NextDay(schedDate)
	if target > today {
		// Guard: cannot pass closing date of a different discoverable campaign that has not closed
		other, hasOther, err := s.Store.LoadDiscoverableCampaign(ctx)
		if err != nil {
			return "", err
		}
		if hasOther && other.ID != campaignID && other.ClosesAt != nil && today <= *other.ClosesAt && target > *other.ClosesAt {
			return "", domain.NewConflict("STATE_CONFLICT", "Advancing time would close another active campaign.", nil)
		}
		today = target
		if err := s.Store.SetToday(ctx, today); err != nil {
			return "", err
		}
	}
	return today, nil
}

func (s *Service) GetInterviewSetup(ctx context.Context, campaignID string) (domain.InterviewSetupResponseDTO, error) {
	c, _, ok, err := s.Store.LoadCampaign(ctx, campaignID)
	if err != nil {
		return domain.InterviewSetupResponseDTO{}, err
	}
	if !ok {
		return domain.InterviewSetupResponseDTO{}, domain.NewNotFound("Campaign not found.")
	}
	setup, err := s.Store.LoadSetup(ctx, campaignID)
	if err != nil {
		return domain.InterviewSetupResponseDTO{}, err
	}
	rooms, err := s.Store.LoadRoomCatalogue(ctx)
	if err != nil {
		return domain.InterviewSetupResponseDTO{}, err
	}
	interviewers, err := s.Store.LoadInterviewerCatalogue(ctx)
	if err != nil {
		return domain.InterviewSetupResponseDTO{}, err
	}
	return domain.InterviewSetupResponseDTO{
		Setup:                setup,
		RoomCatalogue:        rooms,
		InterviewerCatalogue: interviewers,
		Locked:               c.Locked,
	}, nil
}

func (s *Service) PutInterviewSetup(ctx context.Context, campaignID string, in domain.SetupDTO) (domain.InterviewSetupResponseDTO, error) {
	c, _, ok, err := s.Store.LoadCampaign(ctx, campaignID)
	if err != nil {
		return domain.InterviewSetupResponseDTO{}, err
	}
	if !ok {
		return domain.InterviewSetupResponseDTO{}, domain.NewNotFound("Campaign not found.")
	}
	if c.Locked {
		return domain.InterviewSetupResponseDTO{}, domain.NewConflict("STATE_CONFLICT", "Interview setup is locked after schedule confirmation.", nil)
	}

	rooms, err := s.Store.LoadRoomCatalogue(ctx)
	if err != nil {
		return domain.InterviewSetupResponseDTO{}, err
	}
	validRooms := map[string]bool{}
	for _, r := range rooms {
		validRooms[r.ID] = true
	}
	interviewers, err := s.Store.LoadInterviewerCatalogue(ctx)
	if err != nil {
		return domain.InterviewSetupResponseDTO{}, err
	}
	validInts := map[string]bool{}
	for _, iv := range interviewers {
		validInts[iv.ID] = true
	}
	validPositions := map[string]bool{}
	for _, d := range c.Departments {
		for _, p := range d.Positions {
			validPositions[p.ID] = true
		}
	}

	if fields := domain.ValidateSetupInput(in, c.ClosesAt, validRooms, validInts, validPositions); len(fields) > 0 {
		return domain.InterviewSetupResponseDTO{}, domain.NewValidationError("Please correct the highlighted fields.", fields)
	}

	// Guard: cannot remove or change date/time interval of any slot referenced by an application
	prevSetup, err := s.Store.LoadSetup(ctx, campaignID)
	if err != nil {
		return domain.InterviewSetupResponseDTO{}, err
	}
	if prevSetup != nil {
		newSlotMap := map[string]domain.SlotDTO{}
		for _, sl := range in.Slots {
			newSlotMap[sl.ID] = sl
		}
		refRows, err := s.Store.Pool.Query(ctx, `SELECT DISTINCT slot_id FROM application_slots WHERE campaign_id = $1`, campaignID)
		if err != nil {
			return domain.InterviewSetupResponseDTO{}, err
		}
		refSlots := map[string]bool{}
		for refRows.Next() {
			var sid string
			if err := refRows.Scan(&sid); err != nil {
				refRows.Close()
				return domain.InterviewSetupResponseDTO{}, err
			}
			refSlots[sid] = true
		}
		refRows.Close()
		if len(refSlots) > 0 {
			if prevSetup.Date != in.Date {
				return domain.InterviewSetupResponseDTO{}, domain.NewConflict("STATE_CONFLICT", "Cannot change interview date when applications reference existing slots.", nil)
			}
			for _, oldSl := range prevSetup.Slots {
				if !refSlots[oldSl.ID] {
					continue
				}
				newSl, exists := newSlotMap[oldSl.ID]
				if !exists || newSl.Start != oldSl.Start || newSl.End != oldSl.End {
					return domain.InterviewSetupResponseDTO{}, domain.NewConflict("STATE_CONFLICT", "Cannot remove or alter a slot referenced by an application.", nil)
				}
			}
		}
	}

	tx, err := s.Store.Pool.Begin(ctx)
	if err != nil {
		return domain.InterviewSetupResponseDTO{}, err
	}
	defer tx.Rollback(ctx)

	if _, err := tx.Exec(ctx, `
		INSERT INTO interview_setups (campaign_id, interview_date, duration_minutes, updated_at)
		VALUES ($1,$2,$3,NOW())
		ON CONFLICT (campaign_id) DO UPDATE SET interview_date=EXCLUDED.interview_date, duration_minutes=EXCLUDED.duration_minutes, updated_at=NOW()
	`, campaignID, in.Date, in.DurationMinutes); err != nil {
		return domain.InterviewSetupResponseDTO{}, err
	}

	for _, q := range []string{
		`DELETE FROM setup_interviewer_slots WHERE campaign_id = $1`,
		`DELETE FROM setup_interviewer_positions WHERE campaign_id = $1`,
		`DELETE FROM setup_interviewers WHERE campaign_id = $1`,
		`DELETE FROM setup_rooms WHERE campaign_id = $1`,
		`DELETE FROM club_slots WHERE campaign_id = $1`,
	} {
		if _, err := tx.Exec(ctx, q, campaignID); err != nil {
			return domain.InterviewSetupResponseDTO{}, err
		}
	}

	for i, sl := range in.Slots {
		if _, err := tx.Exec(ctx, `INSERT INTO club_slots (campaign_id, id, start_time, end_time, sort_order) VALUES ($1,$2,$3,$4,$5)`,
			campaignID, sl.ID, sl.Start, sl.End, i); err != nil {
			return domain.InterviewSetupResponseDTO{}, err
		}
	}
	for _, rid := range in.SelectedRoomIDs {
		if _, err := tx.Exec(ctx, `INSERT INTO setup_rooms (campaign_id, room_id) VALUES ($1,$2)`, campaignID, rid); err != nil {
			return domain.InterviewSetupResponseDTO{}, err
		}
	}
	for i, iv := range in.Interviewers {
		if _, err := tx.Exec(ctx, `INSERT INTO setup_interviewers (campaign_id, interviewer_id, sort_order) VALUES ($1,$2,$3)`,
			campaignID, iv.ID, i); err != nil {
			return domain.InterviewSetupResponseDTO{}, err
		}
		for _, pid := range iv.PositionIDs {
			if _, err := tx.Exec(ctx, `INSERT INTO setup_interviewer_positions (campaign_id, interviewer_id, position_id) VALUES ($1,$2,$3)`,
				campaignID, iv.ID, pid); err != nil {
				return domain.InterviewSetupResponseDTO{}, err
			}
		}
		for _, sid := range iv.SlotIDs {
			if _, err := tx.Exec(ctx, `INSERT INTO setup_interviewer_slots (campaign_id, interviewer_id, slot_id) VALUES ($1,$2,$3)`,
				campaignID, iv.ID, sid); err != nil {
				return domain.InterviewSetupResponseDTO{}, err
			}
		}
	}

	// Mark existing draft stale only if setup actually changed
	if prevSetup != nil && !setupEqual(*prevSetup, in) {
		if err := s.Store.InvalidateDraftScheduleTx(ctx, tx, campaignID); err != nil {
			return domain.InterviewSetupResponseDTO{}, err
		}
	}

	if err := tx.Commit(ctx); err != nil {
		return domain.InterviewSetupResponseDTO{}, err
	}
	return s.GetInterviewSetup(ctx, campaignID)
}

func setupEqual(a, b domain.SetupDTO) bool {
	if a.Date != b.Date || a.DurationMinutes != b.DurationMinutes || len(a.Slots) != len(b.Slots) || len(a.SelectedRoomIDs) != len(b.SelectedRoomIDs) || len(a.Interviewers) != len(b.Interviewers) {
		return false
	}
	slotMap := map[string]domain.SlotDTO{}
	for _, s := range a.Slots {
		slotMap[s.ID] = s
	}
	for _, s := range b.Slots {
		if prev, ok := slotMap[s.ID]; !ok || prev != s {
			return false
		}
	}
	roomSet := map[string]bool{}
	for _, r := range a.SelectedRoomIDs {
		roomSet[r] = true
	}
	for _, r := range b.SelectedRoomIDs {
		if !roomSet[r] {
			return false
		}
	}
	ivMap := map[string]domain.SetupInterviewerDTO{}
	for _, iv := range a.Interviewers {
		ivMap[iv.ID] = iv
	}
	for _, bi := range b.Interviewers {
		ai, ok := ivMap[bi.ID]
		if !ok || len(ai.PositionIDs) != len(bi.PositionIDs) || len(ai.SlotIDs) != len(bi.SlotIDs) {
			return false
		}
		pSet := map[string]bool{}
		for _, p := range ai.PositionIDs {
			pSet[p] = true
		}
		for _, p := range bi.PositionIDs {
			if !pSet[p] {
				return false
			}
		}
		sSet := map[string]bool{}
		for _, s := range ai.SlotIDs {
			sSet[s] = true
		}
		for _, s := range bi.SlotIDs {
			if !sSet[s] {
				return false
			}
		}
	}
	return true
}

func (s *Service) GetApplicantSlots(ctx context.Context, campaignID, callerRole string) (domain.ApplicantSlotsResponseDTO, error) {
	c, _, ok, err := s.Store.LoadCampaign(ctx, campaignID)
	if err != nil {
		return domain.ApplicantSlotsResponseDTO{}, err
	}
	if !ok || (callerRole == "applicant" && c.State != "Published") {
		return domain.ApplicantSlotsResponseDTO{}, domain.NewNotFound("Campaign not found.")
	}
	setup, err := s.Store.LoadSetup(ctx, campaignID)
	if err != nil {
		return domain.ApplicantSlotsResponseDTO{}, err
	}
	if setup == nil {
		return domain.ApplicantSlotsResponseDTO{
			Date:            nil,
			DurationMinutes: nil,
			Slots:           []domain.SlotDTO{},
		}, nil
	}
	d := setup.Date
	dur := setup.DurationMinutes
	return domain.ApplicantSlotsResponseDTO{
		Date:            &d,
		DurationMinutes: &dur,
		Slots:           setup.Slots,
	}, nil
}

func itoa(n int) string {
	if n == 0 {
		return "0"
	}
	var digits []byte
	for n > 0 {
		digits = append([]byte{byte('0' + n%10)}, digits...)
		n /= 10
	}
	return string(digits)
}
