package postgres

import (
	"context"
	"fmt"

	"clubflow/server/internal/auth"
	"clubflow/server/internal/storage"
	"github.com/jackc/pgx/v5/pgxpool"
)

const SeededA01ScreeningNote = "INTERNAL_NOTE_A01: Strong portfolio and consistent club editorial experience; verify availability for both roles."

var SampleSeedPDF = []byte("%PDF-1.4\n1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R >> endobj\n4 0 obj << /Length 44 >> stream\nBT /F1 12 Tf 72 720 Td (ClubFlow Demo CV) Tj ET\nendstream endobj\nxref\n0 5\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \n0000000115 00000 n \n0000000204 00000 n \ntrailer << /Size 5 /Root 1 0 R >>\nstartxref\n298\n%%EOF\n")

// Seed loads the deterministic PA4 grading data idempotently from an empty or already-seeded DB.
func Seed(ctx context.Context, pool *pgxpool.Pool, files *storage.LocalStore, appToday string) error {
	if err := Migrate(ctx, pool); err != nil {
		return fmt.Errorf("migrate: %w", err)
	}
	if appToday == "" {
		appToday = "2026-11-08"
	}

	if files != nil {
		if err := files.SaveNamedKey("seed-sample-cv.pdf", SampleSeedPDF); err != nil {
			return fmt.Errorf("write sample pdf: %w", err)
		}
	}

	tx, err := pool.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)

	// Reset tables cleanly for deterministic repeatable seed state
	truncateSQL := `
		TRUNCATE TABLE
		auth_rate_limits, google_auth_attempts, email_registration_attempts, auth_session_grants, user_identities,
		notifications, results, assessments, schedule_assignments, schedules,
			screening_notes, cv_files, application_slots, applications,
			setup_interviewer_slots, setup_interviewer_positions, setup_interviewers,
			setup_rooms, club_slots, interview_setups,
			room_availability, rooms,
			positions, departments, campaigns, users, app_meta
		RESTART IDENTITY CASCADE
	`
	if _, err := tx.Exec(ctx, truncateSQL); err != nil {
		return fmt.Errorf("truncate: %w", err)
	}

	if _, err := tx.Exec(ctx, `INSERT INTO app_meta (key, value) VALUES ('today', $1)`, appToday); err != nil {
		return err
	}
	for _, seqSQL := range []string{
		`SELECT setval('seq_campaigns', 2, false)`,
		`SELECT setval('seq_departments', 3, false)`,
		`SELECT setval('seq_positions', 3, false)`,
		`SELECT setval('seq_applications', 7, false)`,
	} {
		if _, err := tx.Exec(ctx, seqSQL); err != nil {
			return err
		}
	}

	type seedUser struct {
		id, handle, email, password, name, role, resourceID string
	}
	users := []seedUser{
		{"u-exec", "exec", "exec@clubflow.test", "exec-demo", "Ban điều hành", "executive", ""},
		{"u-studenta", "studenta", "studenta@clubflow.test", "studenta-demo", "An Nguyễn", "applicant", "applicant-an"},
		{"u-studentb", "studentb", "studentb@clubflow.test", "studentb-demo", "Bảo Trần", "applicant", "applicant-bao"},
		{"u-studentc", "studentc", "studentc@clubflow.test", "studentc-demo", "Chi Lê", "applicant", "applicant-chi"},
		{"u-studentd", "studentd", "studentd@clubflow.test", "studentd-demo", "Dũng Phạm", "applicant", "applicant-dung"},
		{"u-studente", "studente", "studente@clubflow.test", "studente-demo", "Emma Đỗ", "applicant", "applicant-emma"},
		{"u-int-content", "int-content", "int-content@clubflow.test", "int-content-demo", "Ngọc Mai", "interviewer", "interviewer-mai"},
		{"u-int-comms", "int-comms", "int-comms@clubflow.test", "int-comms-demo", "Quốc Bảo", "interviewer", "interviewer-bao"},
		{"u-int-flex", "int-flex", "int-flex@clubflow.test", "int-flex-demo", "Thu Linh", "interviewer", "interviewer-linh"},
	}
	for _, u := range users {
		hash, err := auth.HashPassword(u.password)
		if err != nil {
			return err
		}
		if _, err := tx.Exec(ctx,
			`INSERT INTO users (id, handle, email, password_hash, name, role, resource_id) VALUES ($1,$2,$3,$4,$5,$6,$7)`,
			u.id, u.handle, u.email, hash, u.name, u.role, u.resourceID,
		); err != nil {
			return err
		}
	}

	// Campaign recruitment-2026
	if _, err := tx.Exec(ctx, `
		INSERT INTO campaigns (id, name, club, description, opens_at, closes_at, instructions, state, is_discoverable)
		VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
		"recruitment-2026",
		"Tuyển thành viên Câu lạc bộ 2026",
		"CLB Sáng tạo Sinh viên",
		"Tìm kiếm những thành viên mới cùng xây dựng các dự án sáng tạo trong năm học 2026–2027.",
		"2026-10-01",
		"2026-10-30",
		"Chuẩn bị CV PDF và chọn vị trí phù hợp. Mỗi vị trí cần một hồ sơ riêng.",
		"Published",
		true,
	); err != nil {
		return err
	}

	// Departments & Positions
	if _, err := tx.Exec(ctx, `INSERT INTO departments (id, campaign_id, name, sort_order) VALUES ('content','recruitment-2026','Nội dung',0), ('comms','recruitment-2026','Truyền thông',1)`); err != nil {
		return err
	}
	if _, err := tx.Exec(ctx, `
		INSERT INTO positions (id, department_id, campaign_id, title, description, requirements, quota, sort_order) VALUES
		('content-creator','content','recruitment-2026','Content Creator','Sáng tạo nội dung cho các kênh của CLB.','Viết tiếng Việt tốt, có tinh thần học hỏi.',3,0),
		('communications','comms','recruitment-2026','Communications','Hỗ trợ truyền thông và tổ chức hoạt động.','Giao tiếp tốt, chủ động phối hợp nhóm.',2,0)
	`); err != nil {
		return err
	}

	// Rooms & dated availability for recruitment-2026
	if _, err := tx.Exec(ctx, `INSERT INTO rooms (id, name) VALUES ('room-c101','Phòng C101'), ('room-c102','Phòng C102')`); err != nil {
		return err
	}
	if _, err := tx.Exec(ctx, `
		INSERT INTO room_availability (room_id, avail_date, start_time, end_time) VALUES
		('room-c101','2026-11-07','09:00','11:00'),
		('room-c102','2026-11-07','09:00','11:00')
	`); err != nil {
		return err
	}

	// Interview setup for recruitment-2026
	if _, err := tx.Exec(ctx, `INSERT INTO interview_setups (campaign_id, interview_date, duration_minutes) VALUES ('recruitment-2026','2026-11-07',20)`); err != nil {
		return err
	}
	slots := [][3]string{
		{"slot-0900", "09:00", "09:20"},
		{"slot-0920", "09:20", "09:40"},
		{"slot-0940", "09:40", "10:00"},
		{"slot-1000", "10:00", "10:20"},
		{"slot-1020", "10:20", "10:40"},
		{"slot-1040", "10:40", "11:00"},
	}
	for i, s := range slots {
		if _, err := tx.Exec(ctx, `INSERT INTO club_slots (campaign_id, id, start_time, end_time, sort_order) VALUES ('recruitment-2026',$1,$2,$3,$4)`, s[0], s[1], s[2], i); err != nil {
			return err
		}
	}
	if _, err := tx.Exec(ctx, `INSERT INTO setup_rooms (campaign_id, room_id) VALUES ('recruitment-2026','room-c101'), ('recruitment-2026','room-c102')`); err != nil {
		return err
	}
	if _, err := tx.Exec(ctx, `INSERT INTO setup_interviewers (campaign_id, interviewer_id, sort_order) VALUES ('recruitment-2026','interviewer-mai',0), ('recruitment-2026','interviewer-bao',1), ('recruitment-2026','interviewer-linh',2)`); err != nil {
		return err
	}
	if _, err := tx.Exec(ctx, `
		INSERT INTO setup_interviewer_positions (campaign_id, interviewer_id, position_id) VALUES
		('recruitment-2026','interviewer-mai','content-creator'),
		('recruitment-2026','interviewer-bao','communications'),
		('recruitment-2026','interviewer-linh','content-creator'),
		('recruitment-2026','interviewer-linh','communications')
	`); err != nil {
		return err
	}
	for _, iv := range []string{"interviewer-mai", "interviewer-bao", "interviewer-linh"} {
		for _, s := range slots {
			if _, err := tx.Exec(ctx, `INSERT INTO setup_interviewer_slots (campaign_id, interviewer_id, slot_id) VALUES ('recruitment-2026',$1,$2)`, iv, s[0]); err != nil {
				return err
			}
		}
	}

	// Applications A01..A06
	type seedApp struct {
		id, posID, userID, appID, name, studentID, email, stmt, status, submittedAt, cvName, note string
	}
	apps := []seedApp{
		{"A01", "content-creator", "u-studenta", "applicant-an", "An Nguyễn", "DEMO-001", "studenta@clubflow.test", "Mình yêu thích kể chuyện bằng nội dung số và đã tham gia truyền thông cho các hoạt động sinh viên.", "SHORTLISTED", "2026-10-12T09:14:00+07:00", "An_Nguyen_CV.pdf", SeededA01ScreeningNote},
		{"A02", "communications", "u-studenta", "applicant-an", "An Nguyễn", "DEMO-001", "studenta@clubflow.test", "Mình muốn phát triển kỹ năng truyền thông và phối hợp tổ chức sự kiện.", "SHORTLISTED", "2026-10-12T09:21:00+07:00", "An_Nguyen_Comms_CV.pdf", ""},
		{"A03", "content-creator", "u-studentb", "applicant-bao", "Bảo Trần", "DEMO-002", "studentb@clubflow.test", "Mình có kinh nghiệm viết bài và thiết kế nội dung cho fanpage của khoa.", "SHORTLISTED", "2026-10-14T13:05:00+07:00", "Bao_Tran_CV.pdf", ""},
		{"A04", "communications", "u-studentc", "applicant-chi", "Chi Lê", "DEMO-003", "studentc@clubflow.test", "Mình thích làm việc nhóm, lập kế hoạch nội dung và kết nối cộng đồng.", "SHORTLISTED", "2026-10-16T10:42:00+07:00", "Chi_Le_CV.pdf", ""},
		{"A05", "content-creator", "u-studentd", "applicant-dung", "Dũng Phạm", "DEMO-004", "studentd@clubflow.test", "Mình có thể viết nội dung ngắn, rõ ràng và muốn học thêm về sản xuất truyền thông.", "SHORTLISTED", "2026-10-18T16:30:00+07:00", "Dung_Pham_CV.pdf", ""},
		{"A06", "communications", "u-studente", "applicant-emma", "Emma Đỗ", "DEMO-005", "studente@clubflow.test", "Mình quan tâm đến các hoạt động cộng đồng và truyền thông.", "REJECTED", "2026-10-20T08:50:00+07:00", "Emma_Do_CV.pdf", "Chưa phù hợp yêu cầu vị trí."},
	}
	for _, a := range apps {
		if _, err := tx.Exec(ctx, `
			INSERT INTO applications (id, campaign_id, position_id, applicant_user_id, applicant_id, student_name, student_id, student_email, statement, screening_status, submitted_at)
			VALUES ($1,'recruitment-2026',$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
			a.id, a.posID, a.userID, a.appID, a.name, a.studentID, a.email, a.stmt, a.status, a.submittedAt,
		); err != nil {
			return err
		}
		for _, s := range slots {
			if _, err := tx.Exec(ctx, `INSERT INTO application_slots (application_id, campaign_id, slot_id) VALUES ($1,'recruitment-2026',$2)`, a.id, s[0]); err != nil {
				return err
			}
		}
		if _, err := tx.Exec(ctx, `INSERT INTO cv_files (application_id, storage_key, original_name, mime_type, size_bytes) VALUES ($1,'seed-sample-cv.pdf',$2,'application/pdf',$3)`,
			a.id, a.cvName, len(SampleSeedPDF),
		); err != nil {
			return err
		}
		if a.note != "" {
			if _, err := tx.Exec(ctx, `INSERT INTO screening_notes (application_id, note) VALUES ($1,$2)`, a.id, a.note); err != nil {
				return err
			}
		}
	}

	// Draft schedule S01 with I01..I05 matching docs/api/07-schedules.md
	if _, err := tx.Exec(ctx, `
		INSERT INTO schedules (id, campaign_id, status, revision, stale, schedule_date, window_start, window_end, duration_minutes)
		VALUES ('S01','recruitment-2026','DRAFT',1,false,'2026-11-07','09:00','11:00',20)
	`); err != nil {
		return err
	}
	type seedAssign struct {
		id, appID string
		ivID      *string
		roomID    *string
		start     *string
		end       *string
		status    string
		reason    *string
		order     int
	}
	strPtr := func(s string) *string { return &s }
	assigns := []seedAssign{
		{"I01", "A01", strPtr("interviewer-mai"), strPtr("room-c101"), strPtr("09:00"), strPtr("09:20"), "CONFLICT", nil, 0},
		{"I02", "A02", strPtr("interviewer-bao"), strPtr("room-c102"), strPtr("09:10"), strPtr("09:30"), "CONFLICT", nil, 1},
		{"I03", "A03", strPtr("interviewer-linh"), strPtr("room-c102"), strPtr("09:30"), strPtr("09:50"), "PROPOSED", nil, 2},
		{"I04", "A04", nil, nil, nil, nil, "UNASSIGNED", strPtr("No interview assigned."), 3},
		{"I05", "A05", strPtr("interviewer-mai"), strPtr("room-c101"), strPtr("10:00"), strPtr("10:20"), "PROPOSED", nil, 4},
	}
	for _, a := range assigns {
		if _, err := tx.Exec(ctx, `
			INSERT INTO schedule_assignments (id, schedule_id, application_id, interviewer_id, room_id, assign_date, start_time, end_time, status, reason, sort_order)
			VALUES ($1,'S01',$2,$3,$4,'2026-11-07',$5,$6,$7,$8,$9)`,
			a.id, a.appID, a.ivID, a.roomID, a.start, a.end, a.status, a.reason, a.order,
		); err != nil {
			return err
		}
	}

	return tx.Commit(ctx)
}
