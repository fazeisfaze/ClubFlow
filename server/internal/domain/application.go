package domain

import (
	"bytes"
	"fmt"
	"net/mail"
	"strings"
)

const (
	MaxCVBytes          = 5 * 1024 * 1024 // 5 MiB (5,242,880 bytes) per R2 & S5
	MaxMultipartBody    = 6 * 1024 * 1024 // 6 MiB total body cap
	MaxStatementWords   = 300
	MaxStatementChars   = 12000
	MaxScreeningNoteLen = 2000
	MaxFeedbackLen      = 2000
)

var pdfMagic = []byte("%PDF-")

type ApplicationInput struct {
	PositionID   string
	StudentName  string
	StudentID    string
	StudentEmail string
	Statement    string
	SlotIDs      []string
	CVFilename   string
	CVContentTyp string
	CVBytes      []byte
}

func WordCount(text string) int {
	return len(strings.Fields(strings.TrimSpace(text)))
}

func IsValidEmail(addr string) bool {
	trimmed := strings.TrimSpace(addr)
	if trimmed == "" || len(trimmed) > 254 || strings.ContainsAny(trimmed, " \t\r\n") {
		return false
	}
	parsed, err := mail.ParseAddress(trimmed)
	if err != nil || parsed.Address != trimmed {
		return false
	}
	parts := strings.Split(trimmed, "@")
	return len(parts) == 2 && len(parts[0]) > 0 && strings.Contains(parts[1], ".")
}

func HasPDFMagic(data []byte) bool {
	return len(data) >= len(pdfMagic) && bytes.Equal(data[:len(pdfMagic)], pdfMagic)
}

// ValidateApplicationInput enforces R2 & S5 before any DB or disk write.
func ValidateApplicationInput(in ApplicationInput, validPositions, validSlots map[string]bool) map[string]string {
	fields := map[string]string{}

	if strings.TrimSpace(in.PositionID) == "" || !validPositions[in.PositionID] {
		fields["positionId"] = "Choose a valid position in this campaign."
	}
	name := strings.TrimSpace(in.StudentName)
	if name == "" || len([]rune(name)) > 120 {
		fields["studentName"] = "Enter a student name (1–120 characters)."
	}
	sid := strings.TrimSpace(in.StudentID)
	if sid == "" || len([]rune(sid)) > 40 {
		fields["studentId"] = "Enter a student ID (1–40 characters)."
	}
	if !IsValidEmail(in.StudentEmail) {
		fields["studentEmail"] = "Enter a valid email address."
	}
	stmt := strings.TrimSpace(in.Statement)
	if stmt == "" {
		fields["statement"] = "Statement is required."
	} else if len([]rune(stmt)) > MaxStatementChars || WordCount(stmt) > MaxStatementWords {
		fields["statement"] = fmt.Sprintf("Statement must be at most %d words.", MaxStatementWords)
	}

	if len(in.SlotIDs) == 0 || len(in.SlotIDs) > 96 {
		fields["slotIds"] = "Select at least one available interview slot."
	} else {
		seen := map[string]bool{}
		for i, slotID := range in.SlotIDs {
			if strings.TrimSpace(slotID) == "" || !validSlots[slotID] {
				fields[fmt.Sprintf("slotIds[%d]", i)] = "Selected slot is not in this campaign's schedule."
			} else if seen[slotID] {
				fields[fmt.Sprintf("slotIds[%d]", i)] = "Duplicate slot selection."
			}
			seen[slotID] = true
		}
	}

	if len(in.CVBytes) == 0 {
		fields["cv"] = "Upload a PDF CV."
	} else if len(in.CVBytes) > MaxCVBytes {
		fields["cv"] = "CV must be at most 5 MB."
	} else if !HasPDFMagic(in.CVBytes) {
		fields["cv"] = "CV must be a valid PDF file."
	}

	return fields
}

// SanitizeCSVCell prevents spreadsheet formula injection (=, +, -, @, tab, CR).
func SanitizeCSVCell(v string) string {
	if v == "" {
		return ""
	}
	switch v[0] {
	case '=', '+', '-', '@', '\t', '\r':
		return "'" + v
	default:
		return v
	}
}
