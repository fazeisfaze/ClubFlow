package postgres

import (
	"context"
	"errors"
	"fmt"
	"strings"

	"clubflow/server/internal/domain"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type Store struct {
	Pool *pgxpool.Pool
}

func NewStore(pool *pgxpool.Pool) *Store {
	return &Store{Pool: pool}
}

func (s *Store) Ping(ctx context.Context) error {
	return s.Pool.Ping(ctx)
}

func (s *Store) GetToday(ctx context.Context, fallback string) (string, error) {
	var val string
	err := s.Pool.QueryRow(ctx, `SELECT value FROM app_meta WHERE key = 'today'`).Scan(&val)
	if errors.Is(err, pgx.ErrNoRows) {
		if fallback == "" {
			return "2026-11-08", nil
		}
		return fallback, nil
	}
	return val, err
}

func (s *Store) SetToday(ctx context.Context, today string) error {
	_, err := s.Pool.Exec(ctx, `
		INSERT INTO app_meta (key, value) VALUES ('today', $1)
		ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value
	`, today)
	return err
}

func (s *Store) FindUserByEmailOrHandle(ctx context.Context, identifier string) (domain.User, bool, error) {
	var u domain.User
	err := s.Pool.QueryRow(ctx, `
		SELECT id, handle, email, COALESCE(password_hash, ''), name, role, resource_id
		FROM users
		WHERE LOWER(email) = LOWER($1) OR LOWER(handle) = LOWER($1)
	`, strings.TrimSpace(identifier)).Scan(
		&u.ID, &u.Handle, &u.Email, &u.PasswordHash, &u.Name, &u.Role, &u.ResourceID,
	)
	if errors.Is(err, pgx.ErrNoRows) {
		return domain.User{}, false, nil
	}
	return u, err == nil, err
}

func (s *Store) IsCampaignLocked(ctx context.Context, campaignID string) (bool, error) {
	var status string
	err := s.Pool.QueryRow(ctx, `SELECT status FROM schedules WHERE campaign_id = $1`, campaignID).Scan(&status)
	if errors.Is(err, pgx.ErrNoRows) {
		return false, nil
	}
	if err != nil {
		return false, err
	}
	return status == "CONFIRMED", nil
}

func (s *Store) LoadCampaign(ctx context.Context, campaignID string) (domain.ExecutiveCampaignDTO, bool, bool, error) {
	var c domain.ExecutiveCampaignDTO
	var isDiscoverable bool
	err := s.Pool.QueryRow(ctx, `
		SELECT id, name, club, description, opens_at, closes_at, instructions, state, is_discoverable
		FROM campaigns WHERE id = $1
	`, campaignID).Scan(
		&c.ID, &c.Name, &c.Club, &c.Description, &c.OpensAt, &c.ClosesAt, &c.Instructions, &c.State, &isDiscoverable,
	)
	if errors.Is(err, pgx.ErrNoRows) {
		return domain.ExecutiveCampaignDTO{}, false, false, nil
	}
	if err != nil {
		return domain.ExecutiveCampaignDTO{}, false, false, err
	}
	locked, err := s.IsCampaignLocked(ctx, campaignID)
	if err != nil {
		return domain.ExecutiveCampaignDTO{}, false, false, err
	}
	c.Locked = locked

	depts, err := s.loadDepartments(ctx, campaignID)
	if err != nil {
		return domain.ExecutiveCampaignDTO{}, false, false, err
	}
	c.Departments = depts
	return c, isDiscoverable, true, nil
}

func (s *Store) LoadDiscoverableCampaign(ctx context.Context) (domain.ExecutiveCampaignDTO, bool, error) {
	var id string
	err := s.Pool.QueryRow(ctx, `
		SELECT id FROM campaigns
		WHERE state = 'Published' AND is_discoverable = TRUE
		ORDER BY updated_at DESC LIMIT 1
	`).Scan(&id)
	if errors.Is(err, pgx.ErrNoRows) {
		return domain.ExecutiveCampaignDTO{}, false, nil
	}
	if err != nil {
		return domain.ExecutiveCampaignDTO{}, false, err
	}
	c, _, ok, err := s.LoadCampaign(ctx, id)
	return c, ok, err
}

func (s *Store) loadDepartments(ctx context.Context, campaignID string) ([]domain.DepartmentDTO, error) {
	rows, err := s.Pool.Query(ctx, `
		SELECT id, name FROM departments WHERE campaign_id = $1 ORDER BY sort_order ASC, id ASC
	`, campaignID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	depts := []domain.DepartmentDTO{}
	deptIdx := map[string]int{}
	for rows.Next() {
		var d domain.DepartmentDTO
		if err := rows.Scan(&d.ID, &d.Name); err != nil {
			return nil, err
		}
		d.Positions = []domain.PositionDTO{}
		deptIdx[d.ID] = len(depts)
		depts = append(depts, d)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}

	pRows, err := s.Pool.Query(ctx, `
		SELECT id, department_id, title, description, requirements, quota
		FROM positions WHERE campaign_id = $1 ORDER BY sort_order ASC, id ASC
	`, campaignID)
	if err != nil {
		return nil, err
	}
	defer pRows.Close()

	for pRows.Next() {
		var p domain.PositionDTO
		var deptID string
		if err := pRows.Scan(&p.ID, &deptID, &p.Title, &p.Description, &p.Requirements, &p.Quota); err != nil {
			return nil, err
		}
		if idx, ok := deptIdx[deptID]; ok {
			depts[idx].Positions = append(depts[idx].Positions, p)
		}
	}
	return depts, pRows.Err()
}

func (s *Store) LoadRoomCatalogue(ctx context.Context) ([]domain.CatalogueItemDTO, error) {
	rows, err := s.Pool.Query(ctx, `SELECT id, name FROM rooms ORDER BY id ASC`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []domain.CatalogueItemDTO{}
	for rows.Next() {
		var item domain.CatalogueItemDTO
		if err := rows.Scan(&item.ID, &item.Name); err != nil {
			return nil, err
		}
		out = append(out, item)
	}
	return out, rows.Err()
}

func (s *Store) LoadInterviewerCatalogue(ctx context.Context) ([]domain.CatalogueItemDTO, error) {
	rows, err := s.Pool.Query(ctx, `
		SELECT resource_id, name FROM users
		WHERE role = 'interviewer' AND resource_id <> ''
		ORDER BY resource_id ASC
	`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []domain.CatalogueItemDTO{}
	for rows.Next() {
		var item domain.CatalogueItemDTO
		if err := rows.Scan(&item.ID, &item.Name); err != nil {
			return nil, err
		}
		out = append(out, item)
	}
	return out, rows.Err()
}

func (s *Store) LoadSetup(ctx context.Context, campaignID string) (*domain.SetupDTO, error) {
	var setup domain.SetupDTO
	err := s.Pool.QueryRow(ctx, `
		SELECT interview_date, duration_minutes FROM interview_setups WHERE campaign_id = $1
	`, campaignID).Scan(&setup.Date, &setup.DurationMinutes)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}

	setup.Slots = []domain.SlotDTO{}
	sRows, err := s.Pool.Query(ctx, `
		SELECT id, start_time, end_time FROM club_slots
		WHERE campaign_id = $1 ORDER BY sort_order ASC, start_time ASC, id ASC
	`, campaignID)
	if err != nil {
		return nil, err
	}
	defer sRows.Close()
	for sRows.Next() {
		var sl domain.SlotDTO
		if err := sRows.Scan(&sl.ID, &sl.Start, &sl.End); err != nil {
			return nil, err
		}
		setup.Slots = append(setup.Slots, sl)
	}
	if err := sRows.Err(); err != nil {
		return nil, err
	}

	setup.SelectedRoomIDs = []string{}
	rRows, err := s.Pool.Query(ctx, `
		SELECT room_id FROM setup_rooms WHERE campaign_id = $1 ORDER BY room_id ASC
	`, campaignID)
	if err != nil {
		return nil, err
	}
	defer rRows.Close()
	for rRows.Next() {
		var rid string
		if err := rRows.Scan(&rid); err != nil {
			return nil, err
		}
		setup.SelectedRoomIDs = append(setup.SelectedRoomIDs, rid)
	}
	if err := rRows.Err(); err != nil {
		return nil, err
	}

	setup.Interviewers = []domain.SetupInterviewerDTO{}
	iRows, err := s.Pool.Query(ctx, `
		SELECT interviewer_id FROM setup_interviewers
		WHERE campaign_id = $1 ORDER BY sort_order ASC, interviewer_id ASC
	`, campaignID)
	if err != nil {
		return nil, err
	}
	defer iRows.Close()
	ivIdx := map[string]int{}
	for iRows.Next() {
		var ivID string
		if err := iRows.Scan(&ivID); err != nil {
			return nil, err
		}
		ivIdx[ivID] = len(setup.Interviewers)
		setup.Interviewers = append(setup.Interviewers, domain.SetupInterviewerDTO{
			ID:          ivID,
			PositionIDs: []string{},
			SlotIDs:     []string{},
		})
	}
	if err := iRows.Err(); err != nil {
		return nil, err
	}

	ipRows, err := s.Pool.Query(ctx, `
		SELECT interviewer_id, position_id FROM setup_interviewer_positions
		WHERE campaign_id = $1 ORDER BY interviewer_id ASC, position_id ASC
	`, campaignID)
	if err != nil {
		return nil, err
	}
	defer ipRows.Close()
	for ipRows.Next() {
		var ivID, posID string
		if err := ipRows.Scan(&ivID, &posID); err != nil {
			return nil, err
		}
		if idx, ok := ivIdx[ivID]; ok {
			setup.Interviewers[idx].PositionIDs = append(setup.Interviewers[idx].PositionIDs, posID)
		}
	}
	if err := ipRows.Err(); err != nil {
		return nil, err
	}

	isRows, err := s.Pool.Query(ctx, `
		SELECT interviewer_id, slot_id FROM setup_interviewer_slots
		WHERE campaign_id = $1 ORDER BY interviewer_id ASC, slot_id ASC
	`, campaignID)
	if err != nil {
		return nil, err
	}
	defer isRows.Close()
	for isRows.Next() {
		var ivID, slotID string
		if err := isRows.Scan(&ivID, &slotID); err != nil {
			return nil, err
		}
		if idx, ok := ivIdx[ivID]; ok {
			setup.Interviewers[idx].SlotIDs = append(setup.Interviewers[idx].SlotIDs, slotID)
		}
	}
	return &setup, isRows.Err()
}

func (s *Store) LoadRoomAvailability(ctx context.Context, roomID string) ([]domain.TimeWindow, error) {
	rows, err := s.Pool.Query(ctx, `
		SELECT avail_date, start_time, end_time FROM room_availability
		WHERE room_id = $1 ORDER BY avail_date ASC, start_time ASC
	`, roomID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var out []domain.TimeWindow
	for rows.Next() {
		var w domain.TimeWindow
		if err := rows.Scan(&w.Date, &w.Start, &w.End); err != nil {
			return nil, err
		}
		out = append(out, w)
	}
	return out, rows.Err()
}

func (s *Store) InvalidateDraftScheduleTx(ctx context.Context, tx pgx.Tx, campaignID string) error {
	_, err := tx.Exec(ctx, `
		UPDATE schedules
		SET stale = TRUE, revision = revision + 1, updated_at = NOW()
		WHERE campaign_id = $1 AND status = 'DRAFT'
	`, campaignID)
	return err
}

func (s *Store) LoadCrossCampaignOccupied(ctx context.Context, excludeCampaignID string) ([]domain.OccupiedInterval, error) {
	rows, err := s.Pool.Query(ctx, `
		SELECT sa.id, sa.application_id, a.applicant_id, COALESCE(sa.interviewer_id, ''), COALESCE(sa.room_id, ''),
		       sa.assign_date, COALESCE(sa.start_time, ''), COALESCE(sa.end_time, '')
		FROM schedule_assignments sa
		JOIN schedules sc ON sc.id = sa.schedule_id
		JOIN applications a ON a.id = sa.application_id
		WHERE sc.status = 'CONFIRMED' AND sc.campaign_id <> $1 AND sa.start_time IS NOT NULL AND sa.end_time IS NOT NULL
	`, excludeCampaignID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var out []domain.OccupiedInterval
	for rows.Next() {
		var o domain.OccupiedInterval
		if err := rows.Scan(&o.ID, &o.ApplicationID, &o.ApplicantID, &o.InterviewerID, &o.RoomID, &o.Date, &o.Start, &o.End); err != nil {
			return nil, err
		}
		out = append(out, o)
	}
	return out, rows.Err()
}

// Allowlisted sort order SQL for S1 defense.
func ReviewSortClause(sortKey string) (string, error) {
	switch sortKey {
	case "", "submittedDesc":
		return "a.submitted_at DESC, a.id ASC", nil
	case "submittedAsc":
		return "a.submitted_at ASC, a.id ASC", nil
	case "applicantAsc":
		return "LOWER(a.student_name) ASC, a.id ASC", nil
	case "applicantDesc":
		return "LOWER(a.student_name) DESC, a.id ASC", nil
	default:
		return "", fmt.Errorf("invalid sort key")
	}
}
