package domain

import (
	"fmt"
	"strings"
	"time"
)

type CampaignWriteInput struct {
	Name         string                 `json:"name"`
	Club         string                 `json:"club"`
	Description  string                 `json:"description"`
	OpensAt      *string                `json:"opensAt"`
	ClosesAt     *string                `json:"closesAt"`
	Instructions string                 `json:"instructions"`
	Departments  []DepartmentWriteInput `json:"departments"`
}

type DepartmentWriteInput struct {
	ID        string               `json:"id,omitempty"`
	Name      string               `json:"name"`
	Positions []PositionWriteInput `json:"positions"`
}

type PositionWriteInput struct {
	ID           string `json:"id,omitempty"`
	Title        string `json:"title"`
	Description  string `json:"description"`
	Requirements string `json:"requirements"`
	Quota        *int   `json:"quota"`
}

func IsValidDate(s string) bool {
	if len(s) != 10 {
		return false
	}
	_, err := time.Parse("2006-01-02", s)
	return err == nil
}

func NextDay(dateStr string) string {
	t, err := time.Parse("2006-01-02", dateStr)
	if err != nil {
		return dateStr
	}
	return t.AddDate(0, 0, 1).Format("2006-01-02")
}

func ValidateCampaignDraft(in CampaignWriteInput, existingDeptIDs map[string]bool, existingPosToDept map[string]string, savedSetupDate string) map[string]string {
	fields := map[string]string{}

	if len([]rune(in.Name)) > 120 {
		fields["name"] = "Must be at most 120 characters."
	}
	if len([]rune(in.Club)) > 120 {
		fields["club"] = "Must be at most 120 characters."
	}
	if len([]rune(in.Description)) > 5000 {
		fields["description"] = "Must be at most 5,000 characters."
	}
	if len([]rune(in.Instructions)) > 2000 {
		fields["instructions"] = "Must be at most 2,000 characters."
	}
	if in.OpensAt != nil && *in.OpensAt != "" && !IsValidDate(*in.OpensAt) {
		fields["opensAt"] = "Enter a valid date (YYYY-MM-DD)."
	}
	if in.ClosesAt != nil && *in.ClosesAt != "" && !IsValidDate(*in.ClosesAt) {
		fields["closesAt"] = "Enter a valid date (YYYY-MM-DD)."
	}
	if savedSetupDate != "" {
		if in.ClosesAt == nil || strings.TrimSpace(*in.ClosesAt) == "" {
			fields["closesAt"] = "Closing date is required when interview setup exists."
		} else if IsValidDate(*in.ClosesAt) && *in.ClosesAt >= savedSetupDate {
			fields["closesAt"] = "Closing date must precede the saved interview date."
		}
	}

	if len(in.Departments) > 30 {
		fields["departments"] = "At most 30 departments are allowed."
	}
	seenDepts := map[string]bool{}
	seenPositions := map[string]bool{}
	for di, dept := range in.Departments {
		if len([]rune(dept.Name)) > 120 {
			fields[fmt.Sprintf("departments[%d].name", di)] = "Must be at most 120 characters."
		}
		if dept.ID != "" {
			if seenDepts[dept.ID] {
				fields[fmt.Sprintf("departments[%d].id", di)] = "Duplicate department ID."
			}
			seenDepts[dept.ID] = true
			if existingDeptIDs != nil && !existingDeptIDs[dept.ID] {
				fields[fmt.Sprintf("departments[%d].id", di)] = "Unknown department ID."
			}
		}
		if len(dept.Positions) > 30 {
			fields[fmt.Sprintf("departments[%d].positions", di)] = "At most 30 positions per department."
		}
		for pi, pos := range dept.Positions {
			prefix := fmt.Sprintf("departments[%d].positions[%d]", di, pi)
			if len([]rune(pos.Title)) > 120 {
				fields[prefix+".title"] = "Must be at most 120 characters."
			}
			if len([]rune(pos.Description)) > 2000 {
				fields[prefix+".description"] = "Must be at most 2,000 characters."
			}
			if len([]rune(pos.Requirements)) > 2000 {
				fields[prefix+".requirements"] = "Must be at most 2,000 characters."
			}
			if pos.Quota != nil && (*pos.Quota < 0 || *pos.Quota > 1000) {
				fields[prefix+".quota"] = "Quota must be between 0 and 1,000."
			}
			if pos.ID != "" {
				if seenPositions[pos.ID] {
					fields[prefix+".id"] = "Duplicate position ID."
				}
				seenPositions[pos.ID] = true
				if existingPosToDept != nil {
					ownerDept, ok := existingPosToDept[pos.ID]
					if !ok || (dept.ID != "" && ownerDept != dept.ID) {
						fields[prefix+".id"] = "Unknown or mismatched position ID."
					}
				}
			}
		}
	}
	return fields
}

// ValidateCampaignPublish enforces R1: complete fields, coherent dates, positive quotas.
func ValidateCampaignPublish(c ExecutiveCampaignDTO, savedSetupDate string) map[string]string {
	fields := map[string]string{}

	if strings.TrimSpace(c.Name) == "" {
		fields["name"] = "Campaign name is required."
	}
	if strings.TrimSpace(c.Club) == "" {
		fields["club"] = "Club name is required."
	}
	if strings.TrimSpace(c.Description) == "" {
		fields["description"] = "Campaign description is required."
	}
	if strings.TrimSpace(c.Instructions) == "" {
		fields["instructions"] = "Application instructions are required."
	}

	opensValid := c.OpensAt != nil && IsValidDate(*c.OpensAt)
	closesValid := c.ClosesAt != nil && IsValidDate(*c.ClosesAt)
	if !opensValid {
		fields["opensAt"] = "Opening date is required."
	}
	if !closesValid {
		fields["closesAt"] = "Closing date is required."
	}
	if opensValid && closesValid && *c.ClosesAt < *c.OpensAt {
		fields["closesAt"] = "Closing date must not precede opening date."
	}
	if closesValid && savedSetupDate != "" && *c.ClosesAt >= savedSetupDate {
		fields["closesAt"] = "Closing date must precede the saved interview date."
	}

	if len(c.Departments) == 0 {
		fields["departments"] = "Add at least one department."
	}
	for di, dept := range c.Departments {
		if strings.TrimSpace(dept.Name) == "" {
			fields[fmt.Sprintf("departments[%d].name", di)] = "Department name is required."
		}
		if len(dept.Positions) == 0 {
			fields[fmt.Sprintf("departments[%d].positions", di)] = "Add at least one position."
		}
		for pi, pos := range dept.Positions {
			prefix := fmt.Sprintf("departments[%d].positions[%d]", di, pi)
			if strings.TrimSpace(pos.Title) == "" {
				fields[prefix+".title"] = "Position title is required."
			}
			if strings.TrimSpace(pos.Description) == "" {
				fields[prefix+".description"] = "Position description is required."
			}
			if strings.TrimSpace(pos.Requirements) == "" {
				fields[prefix+".requirements"] = "Position requirements are required."
			}
			if pos.Quota == nil || *pos.Quota < 1 || *pos.Quota > 1000 {
				fields[prefix+".quota"] = "Enter a positive integer."
			}
		}
	}
	return fields
}

func IsValidDuration(d int) bool {
	return d == 15 || d == 20 || d == 30
}

func ParseMinute(hhmm string) (int, bool) {
	if len(hhmm) != 5 || hhmm[2] != ':' {
		return 0, false
	}
	h1, h2 := hhmm[0]-'0', hhmm[1]-'0'
	m1, m2 := hhmm[3]-'0', hhmm[4]-'0'
	if h1 > 9 || h2 > 9 || m1 > 9 || m2 > 9 {
		return 0, false
	}
	h := int(h1)*10 + int(h2)
	m := int(m1)*10 + int(m2)
	if h < 0 || h > 23 || m < 0 || m > 59 {
		return 0, false
	}
	return h*60 + m, true
}

func FormatMinute(mins int) string {
	return fmt.Sprintf("%02d:%02d", mins/60, mins%60)
}

func ValidateSetupInput(in SetupDTO, campaignClosesAt *string, validRooms, validInterviewers, validPositions map[string]bool) map[string]string {
	fields := map[string]string{}

	if !IsValidDate(in.Date) {
		fields["date"] = "Enter a valid interview date (YYYY-MM-DD)."
	} else if campaignClosesAt != nil && IsValidDate(*campaignClosesAt) && in.Date <= *campaignClosesAt {
		fields["date"] = "Interview date must be after the application closing date."
	}

	if !IsValidDuration(in.DurationMinutes) {
		fields["durationMinutes"] = "Choose 15, 20, or 30 minutes."
	}

	slotIDs := map[string]bool{}
	for i, s := range in.Slots {
		if strings.TrimSpace(s.ID) == "" {
			fields[fmt.Sprintf("slots[%d].id", i)] = "Slot ID is required."
		} else if slotIDs[s.ID] {
			fields[fmt.Sprintf("slots[%d].id", i)] = "Duplicate slot ID."
		} else {
			slotIDs[s.ID] = true
		}
		sm, okS := ParseMinute(s.Start)
		em, okE := ParseMinute(s.End)
		if !okS {
			fields[fmt.Sprintf("slots[%d].start", i)] = "Use HH:mm time format."
		}
		if !okE {
			fields[fmt.Sprintf("slots[%d].end", i)] = "Use HH:mm time format."
		}
		if okS && okE {
			if em <= sm {
				fields[fmt.Sprintf("slots[%d].end", i)] = "End time must be after start time."
			} else if IsValidDuration(in.DurationMinutes) && em-sm != in.DurationMinutes {
				fields[fmt.Sprintf("slots[%d].end", i)] = fmt.Sprintf("Slot length must equal %d minutes.", in.DurationMinutes)
			}
		}
	}

	seenRooms := map[string]bool{}
	for i, rid := range in.SelectedRoomIDs {
		if !validRooms[rid] {
			fields[fmt.Sprintf("selectedRoomIds[%d]", i)] = "Unknown room ID."
		} else if seenRooms[rid] {
			fields[fmt.Sprintf("selectedRoomIds[%d]", i)] = "Duplicate room ID."
		}
		seenRooms[rid] = true
	}

	seenInts := map[string]bool{}
	for i, iv := range in.Interviewers {
		if !validInterviewers[iv.ID] {
			fields[fmt.Sprintf("interviewers[%d].id", i)] = "Unknown interviewer ID."
		} else if seenInts[iv.ID] {
			fields[fmt.Sprintf("interviewers[%d].id", i)] = "Duplicate interviewer ID."
		}
		seenInts[iv.ID] = true

		seenPos := map[string]bool{}
		for pi, pid := range iv.PositionIDs {
			if !validPositions[pid] {
				fields[fmt.Sprintf("interviewers[%d].positionIds[%d]", i, pi)] = "Unknown position ID."
			} else if seenPos[pid] {
				fields[fmt.Sprintf("interviewers[%d].positionIds[%d]", i, pi)] = "Duplicate position ID."
			}
			seenPos[pid] = true
		}

		seenSlots := map[string]bool{}
		for si, sid := range iv.SlotIDs {
			if !slotIDs[sid] {
				fields[fmt.Sprintf("interviewers[%d].slotIds[%d]", i, si)] = "Unknown slot ID."
			} else if seenSlots[sid] {
				fields[fmt.Sprintf("interviewers[%d].slotIds[%d]", i, si)] = "Duplicate slot ID."
			}
			seenSlots[sid] = true
		}
	}

	return fields
}
