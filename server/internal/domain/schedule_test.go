package domain_test

import (
	"testing"

	"clubflow/server/internal/domain"
	"github.com/stretchr/testify/require"
)

func TestOverlaps_TouchingBoundaryIsNotConflict(t *testing.T) {
	require.False(t, domain.Overlaps("2026-11-07", "09:00", "09:20", "2026-11-07", "09:20", "09:40"))
	require.True(t, domain.Overlaps("2026-11-07", "09:00", "09:20", "2026-11-07", "09:10", "09:30"))
	require.False(t, domain.Overlaps("2026-11-07", "09:00", "09:20", "2026-11-08", "09:00", "09:20"))
}

func TestGenerateAndReviewSchedule_R5R6R7(t *testing.T) {
	slots := []domain.SlotDTO{
		{ID: "s1", Start: "09:00", End: "09:20"},
		{ID: "s2", Start: "09:20", End: "09:40"},
	}
	avail := domain.MergeAvailability("2026-11-07", slots)
	apps := []domain.SchedApplication{
		{ID: "A01", ApplicantID: "app-an", Applicant: "An", PositionID: "pos-1", Position: "Content", Status: "SHORTLISTED", Availability: avail},
		{ID: "A02", ApplicantID: "app-an", Applicant: "An", PositionID: "pos-2", Position: "Comms", Status: "SHORTLISTED", Availability: avail},
		{ID: "A03", ApplicantID: "app-em", Applicant: "Emma", PositionID: "pos-1", Position: "Content", Status: "REJECTED", Availability: avail},
	}
	interviewers := []domain.SchedInterviewer{
		{ID: "iv-1", Name: "Mai", PositionIDs: map[string]bool{"pos-1": true}, Availability: avail},
		{ID: "iv-2", Name: "Bao", PositionIDs: map[string]bool{"pos-2": true}, Availability: avail},
	}
	rooms := []domain.SchedRoom{
		{ID: "r1", Name: "C101", Availability: avail},
		{ID: "r2", Name: "C102", Availability: avail},
	}

	rows := domain.GenerateSchedule("2026-11-07", "09:00", "09:40", 20, slots, apps, interviewers, rooms, nil, "")
	require.Len(t, rows, 2, "only SHORTLISTED applications are scheduled")
	require.Equal(t, "PROPOSED", rows[0].Status)
	require.Equal(t, "PROPOSED", rows[1].Status)
	require.NotEqual(t, rows[0].Start, rows[1].Start, "same applicant must not overlap")

	rev := domain.ReviewSchedule("2026-11-07", "09:00", "09:40", 20, false, false, true, apps, interviewers, rooms, rows, nil)
	require.True(t, rev.Allowed)
	require.Empty(t, rev.Blockers)

	// Force applicant overlap (R6)
	rows[1].Start = rows[0].Start
	rows[1].End = rows[0].End
	revConflict := domain.ReviewSchedule("2026-11-07", "09:00", "09:40", 20, false, false, true, apps, interviewers, rooms, rows, nil)
	require.False(t, revConflict.Allowed)
	require.Equal(t, "CONFLICT", revConflict.Assignments[0].Status)
	require.Equal(t, "CONFLICT", revConflict.Assignments[1].Status)
	require.NotEmpty(t, revConflict.Blockers)
}

func TestApplicationValidators_R2S5(t *testing.T) {
	require.True(t, domain.HasPDFMagic([]byte("%PDF-1.4 sample")))
	require.False(t, domain.HasPDFMagic([]byte("<html>not a pdf</html>")))
	require.Equal(t, "'=SUM(A1:A2)", domain.SanitizeCSVCell("=SUM(A1:A2)"))
	require.Equal(t, "An Nguyễn", domain.SanitizeCSVCell("An Nguyễn"))
}
