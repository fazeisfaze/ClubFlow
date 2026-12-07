package domain

import (
	"fmt"
	"sort"
)

type TimeWindow struct {
	Date  string
	Start string
	End   string
}

type SchedApplication struct {
	ID           string
	ApplicantID  string
	Applicant    string
	PositionID   string
	Position     string
	Status       string // SUBMITTED | SHORTLISTED | REJECTED
	Availability []TimeWindow
}

type SchedInterviewer struct {
	ID           string
	Name         string
	PositionIDs  map[string]bool
	Availability []TimeWindow
}

type SchedRoom struct {
	ID           string
	Name         string
	Availability []TimeWindow
}

type WorkingAssignment struct {
	ID               string
	ApplicationID    string
	ApplicantID      string
	Applicant        string
	PositionID       string
	Position         string
	InterviewerID    string
	Interviewer      string
	RoomID           string
	Room             string
	Date             string
	Start            string
	End              string
	Status           string // PROPOSED | UNASSIGNED | CONFLICT | CONFIRMED
	Reason           string
	GenerationReason string
	Conflicts        []ConflictRefDTO
}

type OccupiedInterval struct {
	ID            string
	ApplicationID string
	ApplicantID   string
	InterviewerID string
	RoomID        string
	Date          string
	Start         string
	End           string
}

func MergeAvailability(date string, slots []SlotDTO) []TimeWindow {
	if len(slots) == 0 {
		return nil
	}
	sorted := make([]SlotDTO, len(slots))
	copy(sorted, slots)
	sort.Slice(sorted, func(i, j int) bool {
		if sorted[i].Start != sorted[j].Start {
			return sorted[i].Start < sorted[j].Start
		}
		return sorted[i].End < sorted[j].End
	})
	var windows []TimeWindow
	for _, s := range sorted {
		if len(windows) > 0 && s.Start <= windows[len(windows)-1].End {
			if s.End > windows[len(windows)-1].End {
				windows[len(windows)-1].End = s.End
			}
		} else {
			windows = append(windows, TimeWindow{Date: date, Start: s.Start, End: s.End})
		}
	}
	return windows
}

func CoversInterval(windows []TimeWindow, date, start, end string) bool {
	if start == "" || end == "" || start >= end {
		return false
	}
	for _, w := range windows {
		if w.Date == date && w.Start <= start && w.End >= end {
			return true
		}
	}
	return false
}

// Overlaps implements R6 strict half-open interval overlap: a.start < b.end && b.start < a.end.
func Overlaps(dateA, startA, endA, dateB, startB, endB string) bool {
	if dateA == "" || dateA != dateB || startA == "" || endA == "" || startB == "" || endB == "" {
		return false
	}
	return startA < endB && startB < endA
}

func sameResource(a, b OccupiedInterval, kind string) bool {
	switch kind {
	case "applicant":
		return a.ApplicantID != "" && a.ApplicantID == b.ApplicantID
	case "interviewer":
		return a.InterviewerID != "" && a.InterviewerID == b.InterviewerID
	case "room":
		return a.RoomID != "" && a.RoomID == b.RoomID
	default:
		return false
	}
}

func intervalOverlapKind(a, b OccupiedInterval, kind string) bool {
	return sameResource(a, b, kind) && Overlaps(a.Date, a.Start, a.End, b.Date, b.Start, b.End)
}

// GenerateSchedule implements R5 deterministic first-fit scheduling.
func GenerateSchedule(
	date, windowStart, windowEnd string,
	duration int,
	slots []SlotDTO,
	apps []SchedApplication,
	interviewers []SchedInterviewer,
	rooms []SchedRoom,
	externalOccupied []OccupiedInterval,
	idPrefix string,
) []WorkingAssignment {
	var shortlisted []SchedApplication
	for _, a := range apps {
		if a.Status == "SHORTLISTED" {
			shortlisted = append(shortlisted, a)
		}
	}
	sort.Slice(shortlisted, func(i, j int) bool { return shortlisted[i].ID < shortlisted[j].ID })
	sort.Slice(interviewers, func(i, j int) bool { return interviewers[i].ID < interviewers[j].ID })
	sort.Slice(rooms, func(i, j int) bool { return rooms[i].ID < rooms[j].ID })

	wsMin, _ := ParseMinute(windowStart)
	weMin, _ := ParseMinute(windowEnd)

	// Candidate starts from configured club slots fitting [windowStart, windowEnd]
	startSet := map[string]bool{}
	var starts []string
	for _, s := range slots {
		sm, ok := ParseMinute(s.Start)
		if !ok {
			continue
		}
		if sm >= wsMin && sm+duration <= weMin && !startSet[s.Start] {
			startSet[s.Start] = true
			starts = append(starts, s.Start)
		}
	}
	sort.Strings(starts)

	occupied := make([]OccupiedInterval, len(externalOccupied))
	copy(occupied, externalOccupied)

	out := make([]WorkingAssignment, 0, len(shortlisted))
	for idx, app := range shortlisted {
		rowID := fmt.Sprintf("I%02d", idx+1)
		if idPrefix != "" {
			rowID = idPrefix + "-" + rowID
		}
		row := WorkingAssignment{
			ID:            rowID,
			ApplicationID: app.ID,
			ApplicantID:   app.ApplicantID,
			Applicant:     app.Applicant,
			PositionID:    app.PositionID,
			Position:      app.Position,
			Date:          date,
			Status:        "UNASSIGNED",
			Conflicts:     []ConflictRefDTO{},
		}

		// Determine qualified interviewers
		var qualified []SchedInterviewer
		for _, iv := range interviewers {
			if iv.PositionIDs[app.PositionID] {
				qualified = append(qualified, iv)
			}
		}

		placed := false
		if len(qualified) == 0 {
			row.Reason = "No qualified interviewer assigned to this position."
			row.GenerationReason = row.Reason
		} else if len(rooms) == 0 {
			row.Reason = "No selected room available."
			row.GenerationReason = row.Reason
		} else {
			for _, st := range starts {
				sm, _ := ParseMinute(st)
				en := FormatMinute(sm + duration)
				if !CoversInterval(app.Availability, date, st, en) {
					continue
				}
				// Check applicant overlap
				appBusy := false
				for _, occ := range occupied {
					if occ.ApplicantID == app.ApplicantID && Overlaps(date, st, en, occ.Date, occ.Start, occ.End) {
						appBusy = true
						break
					}
				}
				if appBusy {
					continue
				}

				for _, iv := range qualified {
					if !CoversInterval(iv.Availability, date, st, en) {
						continue
					}
					ivBusy := false
					for _, occ := range occupied {
						if occ.InterviewerID == iv.ID && Overlaps(date, st, en, occ.Date, occ.Start, occ.End) {
							ivBusy = true
							break
						}
					}
					if ivBusy {
						continue
					}

					for _, rm := range rooms {
						if !CoversInterval(rm.Availability, date, st, en) {
							continue
						}
						rmBusy := false
						for _, occ := range occupied {
							if occ.RoomID == rm.ID && Overlaps(date, st, en, occ.Date, occ.Start, occ.End) {
								rmBusy = true
								break
							}
						}
						if rmBusy {
							continue
						}

						row.InterviewerID = iv.ID
						row.Interviewer = iv.Name
						row.RoomID = rm.ID
						row.Room = rm.Name
						row.Start = st
						row.End = en
						row.Status = "PROPOSED"
						row.Reason = ""
						occupied = append(occupied, OccupiedInterval{
							ID:            row.ID,
							ApplicationID: row.ApplicationID,
							ApplicantID:   row.ApplicantID,
							InterviewerID: row.InterviewerID,
							RoomID:        row.RoomID,
							Date:          row.Date,
							Start:         row.Start,
							End:           row.End,
						})
						placed = true
						break
					}
					if placed {
						break
					}
				}
				if placed {
					break
				}
			}
			if !placed {
				row.Reason = "No available slot, qualified interviewer, and room combination found."
				row.GenerationReason = row.Reason
			}
		}
		out = append(out, row)
	}
	return out
}

type ReviewResult struct {
	Assignments []WorkingAssignment
	Blockers    []BlockerDTO
	Allowed     bool
}

// ReviewSchedule revalidates all rows (R5, R6, R7) against setup, availability, and overlaps.
func ReviewSchedule(
	date, windowStart, windowEnd string,
	duration int,
	stale bool,
	confirmed bool,
	applicationsClosed bool,
	allApps []SchedApplication,
	interviewers []SchedInterviewer,
	rooms []SchedRoom,
	rows []WorkingAssignment,
	externalOccupied []OccupiedInterval,
) ReviewResult {
	appMap := map[string]SchedApplication{}
	unreviewed := 0
	shortlistedCount := 0
	for _, a := range allApps {
		appMap[a.ID] = a
		if a.Status == "SUBMITTED" {
			unreviewed++
		} else if a.Status == "SHORTLISTED" {
			shortlistedCount++
		}
	}
	ivMap := map[string]SchedInterviewer{}
	for _, iv := range interviewers {
		ivMap[iv.ID] = iv
	}
	rmMap := map[string]SchedRoom{}
	for _, rm := range rooms {
		rmMap[rm.ID] = rm
	}

	wsMin, okWS := ParseMinute(windowStart)
	weMin, okWE := ParseMinute(windowEnd)

	reviewed := make([]WorkingAssignment, len(rows))
	copy(reviewed, rows)

	// Pass 1: validate individual assignment eligibility & availability
	for i := range reviewed {
		r := &reviewed[i]
		r.Conflicts = []ConflictRefDTO{}
		if confirmed {
			r.Status = "CONFIRMED"
			continue
		}
		app, okApp := appMap[r.ApplicationID]
		if !okApp || app.Status != "SHORTLISTED" {
			r.Status = "UNASSIGNED"
			r.Reason = "Application is not shortlisted."
			continue
		}
		if r.Start == "" || r.End == "" || r.InterviewerID == "" || r.RoomID == "" {
			r.Status = "UNASSIGNED"
			if r.Reason == "" {
				r.Reason = "No interview assigned."
			}
			continue
		}
		sm, okS := ParseMinute(r.Start)
		em, okE := ParseMinute(r.End)
		if !okS || !okE || em-sm != duration || (okWS && okWE && (sm < wsMin || em > weMin)) {
			r.Status = "UNASSIGNED"
			r.Reason = "Assigned time falls outside the schedule window or duration."
			continue
		}
		iv, okIV := ivMap[r.InterviewerID]
		if !okIV {
			r.Status = "UNASSIGNED"
			r.Reason = "Selected interviewer is not configured in setup."
			continue
		}
		if !iv.PositionIDs[app.PositionID] {
			r.Status = "UNASSIGNED"
			r.Reason = "Selected interviewer is not qualified for this position."
			continue
		}
		rm, okRM := rmMap[r.RoomID]
		if !okRM {
			r.Status = "UNASSIGNED"
			r.Reason = "Selected room is not in the campaign room selection."
			continue
		}
		if !CoversInterval(app.Availability, r.Date, r.Start, r.End) {
			r.Status = "UNASSIGNED"
			r.Reason = "Applicant is not available at this time."
			continue
		}
		if !CoversInterval(iv.Availability, r.Date, r.Start, r.End) {
			r.Status = "UNASSIGNED"
			r.Reason = "Interviewer is not available at this time."
			continue
		}
		if !CoversInterval(rm.Availability, r.Date, r.Start, r.End) {
			r.Status = "UNASSIGNED"
			r.Reason = "Room is not available at this time."
			continue
		}
		r.Status = "PROPOSED"
		r.Reason = ""
	}

	// Pass 2: check pairwise intra-draft overlaps + cross-campaign confirmed overlaps (R6)
	if !confirmed {
		kinds := []string{"applicant", "interviewer", "room"}
		for i := range reviewed {
			if reviewed[i].Status == "UNASSIGNED" {
				continue
			}
			a := OccupiedInterval{
				ID:            reviewed[i].ID,
				ApplicationID: reviewed[i].ApplicationID,
				ApplicantID:   reviewed[i].ApplicantID,
				InterviewerID: reviewed[i].InterviewerID,
				RoomID:        reviewed[i].RoomID,
				Date:          reviewed[i].Date,
				Start:         reviewed[i].Start,
				End:           reviewed[i].End,
			}
			seenRef := map[string]bool{}
			for j := range reviewed {
				if i == j || reviewed[j].Status == "UNASSIGNED" {
					continue
				}
				b := OccupiedInterval{
					ID:            reviewed[j].ID,
					ApplicationID: reviewed[j].ApplicationID,
					ApplicantID:   reviewed[j].ApplicantID,
					InterviewerID: reviewed[j].InterviewerID,
					RoomID:        reviewed[j].RoomID,
					Date:          reviewed[j].Date,
					Start:         reviewed[j].Start,
					End:           reviewed[j].End,
				}
				for _, k := range kinds {
					if intervalOverlapKind(a, b, k) {
						key := k + ":" + b.ApplicationID
						if !seenRef[key] {
							seenRef[key] = true
							reviewed[i].Conflicts = append(reviewed[i].Conflicts, ConflictRefDTO{
								Kind:               k,
								OtherApplicationID: b.ApplicationID,
							})
						}
					}
				}
			}
			for _, ext := range externalOccupied {
				if ext.ID == a.ID {
					continue
				}
				for _, k := range kinds {
					if intervalOverlapKind(a, ext, k) {
						key := k + ":" + ext.ApplicationID
						if !seenRef[key] {
							seenRef[key] = true
							reviewed[i].Conflicts = append(reviewed[i].Conflicts, ConflictRefDTO{
								Kind:               k,
								OtherApplicationID: ext.ApplicationID,
							})
						}
					}
				}
			}
			if len(reviewed[i].Conflicts) > 0 {
				reviewed[i].Status = "CONFLICT"
			}
		}
	}

	// Pass 3: compute R7 confirmation blockers
	var blockers []BlockerDTO
	if !applicationsClosed {
		blockers = append(blockers, BlockerDTO{ApplicationID: nil, Reason: "Applications are still open."})
	}
	if unreviewed > 0 {
		blockers = append(blockers, BlockerDTO{ApplicationID: nil, Reason: fmt.Sprintf("%d application(s) still need a screening decision.", unreviewed)})
	}
	if shortlistedCount == 0 {
		blockers = append(blockers, BlockerDTO{ApplicationID: nil, Reason: "No shortlisted applications to schedule."})
	}
	if stale {
		blockers = append(blockers, BlockerDTO{ApplicationID: nil, Reason: "Schedule draft is stale after setup or screening changes; regenerate first."})
	}

	assignedApps := map[string]bool{}
	for _, r := range reviewed {
		assignedApps[r.ApplicationID] = true
		appID := r.ApplicationID
		switch r.Status {
		case "CONFLICT":
			for _, c := range r.Conflicts {
				var msg string
				switch c.Kind {
				case "applicant":
					msg = fmt.Sprintf("Overlaps %s for the same applicant.", c.OtherApplicationID)
				case "interviewer":
					msg = fmt.Sprintf("Overlaps %s for the same interviewer.", c.OtherApplicationID)
				case "room":
					msg = fmt.Sprintf("Overlaps %s for the same room.", c.OtherApplicationID)
				}
				blockers = append(blockers, BlockerDTO{ApplicationID: &appID, Reason: msg})
			}
		case "UNASSIGNED":
			reason := r.Reason
			if reason == "" {
				reason = "No interview assigned."
			}
			blockers = append(blockers, BlockerDTO{ApplicationID: &appID, Reason: reason})
		}
	}
	for _, a := range allApps {
		if a.Status == "SHORTLISTED" && !assignedApps[a.ID] {
			appID := a.ID
			blockers = append(blockers, BlockerDTO{ApplicationID: &appID, Reason: "Shortlisted application is missing from schedule."})
		}
	}

	return ReviewResult{
		Assignments: reviewed,
		Blockers:    blockers,
		Allowed:     len(blockers) == 0,
	}
}
