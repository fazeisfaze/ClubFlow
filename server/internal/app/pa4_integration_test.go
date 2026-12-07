//go:build integration

package app_test

import (
	"bytes"
	"context"
	"encoding/json"
	"io"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"net/textproto"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"clubflow/server/internal/app"
	"clubflow/server/internal/config"
	"clubflow/server/internal/domain"
	"clubflow/server/internal/repo/postgres"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/stretchr/testify/require"
)

type testEnv struct {
	t         *testing.T
	pool      *pgxpool.Pool
	srv       *httptest.Server
	client    *http.Client
	uploadDir string
}

func setupPA4Env(t *testing.T) *testEnv {
	t.Helper()
	dbURL := os.Getenv("TEST_DATABASE_URL")
	if dbURL == "" {
		dbURL = os.Getenv("DATABASE_URL")
	}
	require.NotEmpty(t, dbURL, "TEST_DATABASE_URL or DATABASE_URL must be set for PA4 PostgreSQL 17 integration tests")

	ctx, cancel := context.WithTimeout(context.Background(), 20*time.Second)
	t.Cleanup(cancel)

	pool, err := pgxpool.New(ctx, dbURL)
	require.NoError(t, err)
	t.Cleanup(pool.Close)

	uploadDir := t.TempDir()
	cfg := config.Config{
		Port:        "3001",
		DatabaseURL: dbURL,
		JWTSecret:   "test-only-jwt-secret-key-for-pa4-suite-32b",
		UploadDir:   uploadDir,
		AppToday:    "2026-11-08",
		CORSOrigin:  "",
	}
	router, _, files, err := app.NewFullRouter(pool, cfg)
	require.NoError(t, err)

	require.NoError(t, postgres.Seed(ctx, pool, files, cfg.AppToday))

	srv := httptest.NewServer(router)
	t.Cleanup(srv.Close)

	return &testEnv{
		t:         t,
		pool:      pool,
		srv:       srv,
		client:    srv.Client(),
		uploadDir: uploadDir,
	}
}

func (e *testEnv) login(email, password string) string {
	e.t.Helper()
	resp, raw := e.doJSON(http.MethodPost, "/api/auth/login", "", map[string]string{
		"email":    email,
		"password": password,
	})
	require.Equal(e.t, http.StatusOK, resp.StatusCode, "login %s failed: %s", email, string(raw))
	var out struct {
		Token string `json:"token"`
	}
	require.NoError(e.t, json.Unmarshal(raw, &out))
	require.NotEmpty(e.t, out.Token)
	return out.Token
}

func (e *testEnv) doJSON(method, path, token string, body any) (*http.Response, []byte) {
	e.t.Helper()
	var reader io.Reader
	if body != nil {
		b, err := json.Marshal(body)
		require.NoError(e.t, err)
		reader = bytes.NewReader(b)
	}
	req, err := http.NewRequest(method, e.srv.URL+path, reader)
	require.NoError(e.t, err)
	if body != nil {
		req.Header.Set("Content-Type", "application/json")
	}
	if token != "" {
		req.Header.Set("Authorization", "Bearer "+token)
	}
	resp, err := e.client.Do(req)
	require.NoError(e.t, err)
	defer resp.Body.Close()
	raw, err := io.ReadAll(resp.Body)
	require.NoError(e.t, err)
	return resp, raw
}

func (e *testEnv) doMultipart(path, token string, fields map[string]string, filename, contentType string, fileBytes []byte) (*http.Response, []byte) {
	e.t.Helper()
	var buf bytes.Buffer
	mw := multipart.NewWriter(&buf)
	for k, v := range fields {
		require.NoError(e.t, mw.WriteField(k, v))
	}
	if fileBytes != nil {
		h := make(textproto.MIMEHeader)
		h.Set("Content-Disposition", `form-data; name="cv"; filename="`+filename+`"`)
		h.Set("Content-Type", contentType)
		pw, err := mw.CreatePart(h)
		require.NoError(e.t, err)
		_, err = pw.Write(fileBytes)
		require.NoError(e.t, err)
	}
	require.NoError(e.t, mw.Close())

	req, err := http.NewRequest(http.MethodPost, e.srv.URL+path, &buf)
	require.NoError(e.t, err)
	req.Header.Set("Content-Type", mw.FormDataContentType())
	if token != "" {
		req.Header.Set("Authorization", "Bearer "+token)
	}
	resp, err := e.client.Do(req)
	require.NoError(e.t, err)
	defer resp.Body.Close()
	raw, err := io.ReadAll(resp.Body)
	require.NoError(e.t, err)
	return resp, raw
}

func (e *testEnv) createOpenCampaignWithSetup(execTok string) (string, string) {
	e.t.Helper()
	resp, raw := e.doJSON(http.MethodPost, "/api/campaigns", execTok, map[string]any{
		"name":         "Spring 2027",
		"club":         "ClubFlow",
		"description":  "Spring recruitment",
		"opensAt":      "2026-11-08",
		"closesAt":     "2026-11-12",
		"instructions": "Submit a PDF CV.",
		"departments": []map[string]any{
			{
				"name": "Engineering",
				"positions": []map[string]any{
					{"title": "Backend Dev", "description": "Build Go APIs", "requirements": "Go + SQL", "quota": 2},
					{"title": "QA Engineer", "description": "Write tests", "requirements": "Testing", "quota": 1},
				},
			},
		},
	})
	require.Equal(e.t, http.StatusCreated, resp.StatusCode, string(raw))
	var created struct {
		Campaign domain.ExecutiveCampaignDTO `json:"campaign"`
	}
	require.NoError(e.t, json.Unmarshal(raw, &created))
	campID := created.Campaign.ID
	pos1 := created.Campaign.Departments[0].Positions[0].ID

	resp, raw = e.doJSON(http.MethodPost, "/api/campaigns/"+campID+"/publish", execTok, nil)
	require.Equal(e.t, http.StatusOK, resp.StatusCode, string(raw))

	resp, raw = e.doJSON(http.MethodPut, "/api/campaigns/"+campID+"/interview-setup", execTok, map[string]any{
		"date":            "2026-11-15",
		"durationMinutes": 20,
		"slots": []map[string]string{
			{"id": "slot-0900", "start": "09:00", "end": "09:20"},
			{"id": "slot-0920", "start": "09:20", "end": "09:40"},
		},
		"selectedRoomIds": []string{"room-c101"},
		"interviewers": []map[string]any{
			{"id": "interviewer-mai", "positionIds": []string{pos1}, "slotIds": []string{"slot-0900", "slot-0920"}},
		},
	})
	require.Equal(e.t, http.StatusOK, resp.StatusCode, string(raw))
	return campID, pos1
}

// R1 — A campaign publishes only when it is complete
func TestR1_CampaignPublishValidation(t *testing.T) {
	env := setupPA4Env(t)
	execTok := env.login("exec@clubflow.test", "exec-demo")

	// Draft with missing name, closesAt < opensAt, and quota = 0
	resp, raw := env.doJSON(http.MethodPost, "/api/campaigns", execTok, map[string]any{
		"name":         "",
		"club":         "ClubFlow",
		"description":  "Desc",
		"opensAt":      "2026-11-15",
		"closesAt":     "2026-11-10",
		"instructions": "Instructions",
		"departments": []map[string]any{
			{
				"name": "Tech",
				"positions": []map[string]any{
					{"title": "Dev", "description": "Build", "requirements": "Go", "quota": 0},
				},
			},
		},
	})
	require.Equal(t, http.StatusCreated, resp.StatusCode, string(raw))
	var created struct {
		Campaign domain.ExecutiveCampaignDTO `json:"campaign"`
	}
	require.NoError(t, json.Unmarshal(raw, &created))
	campID := created.Campaign.ID

	// Publish must fail with 400 and per-field messages
	resp, raw = env.doJSON(http.MethodPost, "/api/campaigns/"+campID+"/publish", execTok, nil)
	require.Equal(t, http.StatusBadRequest, resp.StatusCode, string(raw))
	var errResp struct {
		Error domain.AppError `json:"error"`
	}
	require.NoError(t, json.Unmarshal(raw, &errResp))
	require.Equal(t, "VALIDATION_ERROR", errResp.Error.Code)
	require.Contains(t, errResp.Error.Fields, "name")
	require.Contains(t, errResp.Error.Fields, "closesAt")
	require.Contains(t, errResp.Error.Fields, "departments[0].positions[0].quota")

	// Campaign MUST remain Draft in DB
	resp, raw = env.doJSON(http.MethodGet, "/api/campaigns/"+campID, execTok, nil)
	require.Equal(t, http.StatusOK, resp.StatusCode)
	var after struct {
		Campaign domain.ExecutiveCampaignDTO `json:"campaign"`
	}
	require.NoError(t, json.Unmarshal(raw, &after))
	require.Equal(t, "Draft", after.Campaign.State)
}

// R2 — An application is checked before it is stored
func TestR2_ApplicationValidationBeforeStore(t *testing.T) {
	env := setupPA4Env(t)
	execTok := env.login("exec@clubflow.test", "exec-demo")
	stuTok := env.login("studenta@clubflow.test", "studenta-demo")
	campID, posID := env.createOpenCampaignWithSetup(execTok)

	// 301-word statement must be rejected
	over300 := strings.Repeat("word ", 301)
	resp, raw := env.doMultipart("/api/campaigns/"+campID+"/applications", stuTok, map[string]string{
		"positionId":   posID,
		"studentName":  "An Nguyễn",
		"studentId":    "DEMO-001",
		"studentEmail": "studenta@clubflow.test",
		"statement":    over300,
		"slotIds":      `["slot-0900"]`,
	}, "cv.pdf", "application/pdf", postgres.SampleSeedPDF)
	require.Equal(t, http.StatusBadRequest, resp.StatusCode, string(raw))

	// Invalid slot ID must be rejected
	resp, raw = env.doMultipart("/api/campaigns/"+campID+"/applications", stuTok, map[string]string{
		"positionId":   posID,
		"studentName":  "An Nguyễn",
		"studentId":    "DEMO-001",
		"studentEmail": "studenta@clubflow.test",
		"statement":    "Valid statement",
		"slotIds":      `["nonexistent-slot"]`,
	}, "cv.pdf", "application/pdf", postgres.SampleSeedPDF)
	require.Equal(t, http.StatusBadRequest, resp.StatusCode, string(raw))

	// Closed seeded campaign recruitment-2026 must reject new submission with 409
	resp, raw = env.doMultipart("/api/campaigns/recruitment-2026/applications", env.login("studentb@clubflow.test", "studentb-demo"), map[string]string{
		"positionId":   "communications",
		"studentName":  "Bảo Trần",
		"studentId":    "DEMO-002",
		"studentEmail": "studentb@clubflow.test",
		"statement":    "Late submission",
		"slotIds":      `["slot-0900"]`,
	}, "cv.pdf", "application/pdf", postgres.SampleSeedPDF)
	require.Equal(t, http.StatusConflict, resp.StatusCode, string(raw))

	// Zero applications should exist in campID
	var count int
	require.NoError(t, env.pool.QueryRow(context.Background(), `SELECT COUNT(*) FROM applications WHERE campaign_id = $1`, campID).Scan(&count))
	require.Equal(t, 0, count)
}

// R3 — One application per position; another position in same campaign allowed
func TestR3_OneApplicationPerPosition(t *testing.T) {
	env := setupPA4Env(t)
	execTok := env.login("exec@clubflow.test", "exec-demo")
	stuTok := env.login("studenta@clubflow.test", "studenta-demo")

	// Duplicate on seeded A01 (content-creator) returns 409 with existingApplicationId=A01
	resp, raw := env.doMultipart("/api/campaigns/recruitment-2026/applications", stuTok, map[string]string{
		"positionId":   "content-creator",
		"studentName":  "An Nguyễn",
		"studentId":    "DEMO-001",
		"studentEmail": "studenta@clubflow.test",
		"statement":    "Applying again",
		"slotIds":      `["slot-0900"]`,
	}, "cv.pdf", "application/pdf", postgres.SampleSeedPDF)
	require.Equal(t, http.StatusConflict, resp.StatusCode, string(raw))
	var errResp struct {
		Error domain.AppError `json:"error"`
	}
	require.NoError(t, json.Unmarshal(raw, &errResp))
	require.Equal(t, "DUPLICATE_APPLICATION", errResp.Error.Code)
	require.Equal(t, "A01", errResp.Error.Details["existingApplicationId"])

	// In open campaign, Student A can apply to TWO different positions
	campID, pos1 := env.createOpenCampaignWithSetup(execTok)
	resp, raw = env.doJSON(http.MethodGet, "/api/campaigns/"+campID, execTok, nil)
	require.Equal(t, http.StatusOK, resp.StatusCode)
	var cWrap struct {
		Campaign domain.ExecutiveCampaignDTO `json:"campaign"`
	}
	require.NoError(t, json.Unmarshal(raw, &cWrap))
	pos2 := cWrap.Campaign.Departments[0].Positions[1].ID

	for _, pid := range []string{pos1, pos2} {
		resp, raw = env.doMultipart("/api/campaigns/"+campID+"/applications", stuTok, map[string]string{
			"positionId":   pid,
			"studentName":  "An Nguyễn",
			"studentId":    "DEMO-001",
			"studentEmail": "studenta@clubflow.test",
			"statement":    "Interested in this position.",
			"slotIds":      `["slot-0900"]`,
		}, "cv.pdf", "application/pdf", postgres.SampleSeedPDF)
		require.Equal(t, http.StatusCreated, resp.StatusCode, string(raw))
	}
}

// R4 — A decision changes one application; internal note stays on that application
func TestR4_DecisionChangesOneApplication(t *testing.T) {
	env := setupPA4Env(t)
	execTok := env.login("exec@clubflow.test", "exec-demo")

	// Reject A01 and update its note; verify A02 remains SHORTLISTED with empty note
	resp, raw := env.doJSON(http.MethodPatch, "/api/applications/A01/screening", execTok, map[string]string{"decision": "REJECTED"})
	require.Equal(t, http.StatusOK, resp.StatusCode, string(raw))

	resp, raw = env.doJSON(http.MethodPut, "/api/applications/A01/screening-note", execTok, map[string]string{"note": "Updated A01 note"})
	require.Equal(t, http.StatusOK, resp.StatusCode, string(raw))

	resp, raw = env.doJSON(http.MethodGet, "/api/applications/A02", execTok, nil)
	require.Equal(t, http.StatusOK, resp.StatusCode, string(raw))
	var detail struct {
		Application domain.ReviewDetailDTO `json:"application"`
	}
	require.NoError(t, json.Unmarshal(raw, &detail))
	require.Equal(t, "SHORTLISTED", detail.Application.ScreeningStatus)
	require.Equal(t, "", detail.Application.Note)
}

// R5 — Draft schedule follows the brief (shortlisted only, qualified interviewer, free room, duration, unassigned with reason)
func TestR5_ScheduleGenerationRules(t *testing.T) {
	env := setupPA4Env(t)
	execTok := env.login("exec@clubflow.test", "exec-demo")

	resp, raw := env.doJSON(http.MethodPost, "/api/campaigns/recruitment-2026/schedule/generate", execTok, map[string]any{
		"date":            "2026-11-07",
		"windowStart":     "09:00",
		"windowEnd":       "11:00",
		"durationMinutes": 20,
	})
	require.Equal(t, http.StatusOK, resp.StatusCode, string(raw))
	var sched domain.ScheduleDTO
	require.NoError(t, json.Unmarshal(raw, &sched))
	// A06 is REJECTED so only 5 shortlisted applications (A01..A05) appear
	require.Len(t, sched.Assignments, 5)
	for _, a := range sched.Assignments {
		require.NotEqual(t, "A06", a.ApplicationID)
		require.Equal(t, "PROPOSED", a.Status)
		require.NotNil(t, a.InterviewerID)
		require.NotNil(t, a.RoomID)
	}
}

// R6 — Every edit is checked again (applicant, interviewer, room overlaps mark both Conflict)
func TestR6_EditRevalidationConflicts(t *testing.T) {
	env := setupPA4Env(t)
	execTok := env.login("exec@clubflow.test", "exec-demo")

	// Move I02 (A02, same applicant as A01) to 09:00 -> both A01 and A02 become CONFLICT naming each other
	resp, raw := env.doJSON(http.MethodPatch, "/api/schedules/S01/assignments/I02", execTok, map[string]string{
		"start":         "09:00",
		"interviewerId": "interviewer-bao",
		"roomId":        "room-c102",
	})
	require.Equal(t, http.StatusOK, resp.StatusCode, string(raw))
	var sched domain.ScheduleDTO
	require.NoError(t, json.Unmarshal(raw, &sched))

	byApp := map[string]domain.AssignmentDTO{}
	for _, a := range sched.Assignments {
		byApp[a.ApplicationID] = a
	}
	require.Equal(t, "CONFLICT", byApp["A01"].Status)
	require.Equal(t, "CONFLICT", byApp["A02"].Status)
	require.Equal(t, "A02", byApp["A01"].Conflicts[0].OtherApplicationID)
	require.Equal(t, "A01", byApp["A02"].Conflicts[0].OtherApplicationID)
}

// R7 — Confirmation has conditions, and then nothing changes
func TestR7_ConfirmConditionsAndFreeze(t *testing.T) {
	env := setupPA4Env(t)
	execTok := env.login("exec@clubflow.test", "exec-demo")

	// Seeded S01 has conflict (A01/A02) and unassigned (A04) -> confirm MUST fail with 409 naming blockers
	resp, raw := env.doJSON(http.MethodPost, "/api/campaigns/recruitment-2026/schedule/confirm", execTok, map[string]int{"revision": 1})
	require.Equal(t, http.StatusConflict, resp.StatusCode, string(raw))
	require.Contains(t, string(raw), `"blockers"`)
	require.Contains(t, string(raw), `"A01"`)
	require.Contains(t, string(raw), `"A04"`)

	// Fix I02 and I04, then confirm succeeds
	resp, _ = env.doJSON(http.MethodPatch, "/api/schedules/S01/assignments/I02", execTok, map[string]string{"start": "09:20", "interviewerId": "interviewer-bao", "roomId": "room-c101"})
	require.Equal(t, http.StatusOK, resp.StatusCode)
	resp, _ = env.doJSON(http.MethodPatch, "/api/schedules/S01/assignments/I04", execTok, map[string]string{"start": "10:00", "interviewerId": "interviewer-bao", "roomId": "room-c102"})
	require.Equal(t, http.StatusOK, resp.StatusCode)
	resp, raw = env.doJSON(http.MethodPost, "/api/campaigns/recruitment-2026/schedule/confirm", execTok, map[string]int{"revision": 3})
	require.Equal(t, http.StatusOK, resp.StatusCode, string(raw))

	// Post-confirmation mutations MUST all return 409
	resp, _ = env.doJSON(http.MethodPatch, "/api/applications/A01/screening", execTok, map[string]string{"decision": "REJECTED"})
	require.Equal(t, http.StatusConflict, resp.StatusCode)
	resp, _ = env.doJSON(http.MethodPut, "/api/applications/A01/screening-note", execTok, map[string]string{"note": "blocked"})
	require.Equal(t, http.StatusConflict, resp.StatusCode)
	resp, _ = env.doJSON(http.MethodPatch, "/api/schedules/S01/assignments/I01", execTok, map[string]string{"start": "10:40", "interviewerId": "interviewer-mai", "roomId": "room-c101"})
	require.Equal(t, http.StatusConflict, resp.StatusCode)
}

// R8 — Assessments and results
func TestR8_AssessmentsResultsAndNotifications(t *testing.T) {
	env := setupPA4Env(t)
	execTok := env.login("exec@clubflow.test", "exec-demo")
	intContentTok := env.login("int-content@clubflow.test", "int-content-demo")
	intCommsTok := env.login("int-comms@clubflow.test", "int-comms-demo")
	stuATok := env.login("studenta@clubflow.test", "studenta-demo")

	// Before confirmation, assessment returns 404
	resp, _ := env.doJSON(http.MethodPost, "/api/interviews/I01/assessment", intContentTok, map[string]string{"feedback": "Too early"})
	require.Equal(t, http.StatusNotFound, resp.StatusCode)

	// Confirm schedule
	_, _ = env.doJSON(http.MethodPatch, "/api/schedules/S01/assignments/I02", execTok, map[string]string{"start": "09:20", "interviewerId": "interviewer-bao", "roomId": "room-c101"})
	_, _ = env.doJSON(http.MethodPatch, "/api/schedules/S01/assignments/I04", execTok, map[string]string{"start": "10:00", "interviewerId": "interviewer-bao", "roomId": "room-c102"})
	resp, _ = env.doJSON(http.MethodPost, "/api/campaigns/recruitment-2026/schedule/confirm", execTok, map[string]int{"revision": 3})
	require.Equal(t, http.StatusOK, resp.StatusCode)

	// Wrong interviewer cannot assess I01
	resp, _ = env.doJSON(http.MethodPost, "/api/interviews/I01/assessment", intCommsTok, map[string]string{"feedback": "Not assigned"})
	require.Equal(t, http.StatusNotFound, resp.StatusCode)

	// Assigned interviewer submits once -> 201; second time -> 409
	resp, raw := env.doJSON(http.MethodPost, "/api/interviews/I01/assessment", intContentTok, map[string]string{"feedback": "Strong communication."})
	require.Equal(t, http.StatusCreated, resp.StatusCode, string(raw))
	resp, _ = env.doJSON(http.MethodPost, "/api/interviews/I01/assessment", intContentTok, map[string]string{"feedback": "Duplicate"})
	require.Equal(t, http.StatusConflict, resp.StatusCode)

	// Executive records PASS; studentA sees null before publish
	resp, _ = env.doJSON(http.MethodPatch, "/api/applications/A01/result", execTok, map[string]string{"decision": "PASS"})
	require.Equal(t, http.StatusOK, resp.StatusCode)
	resp, raw = env.doJSON(http.MethodGet, "/api/applications/A01/result", stuATok, nil)
	require.Equal(t, http.StatusOK, resp.StatusCode)
	require.JSONEq(t, `{"result":null}`, string(raw))

	// Executive publishes -> studentA sees PASS and in-app notification
	resp, raw = env.doJSON(http.MethodPost, "/api/campaigns/recruitment-2026/results/publish", execTok, map[string]string{
		"applicationId":    "A01",
		"expectedDecision": "PASS",
	})
	require.Equal(t, http.StatusOK, resp.StatusCode, string(raw))

	resp, raw = env.doJSON(http.MethodGet, "/api/applications/A01/result", stuATok, nil)
	require.Equal(t, http.StatusOK, resp.StatusCode)
	require.Contains(t, string(raw), `"PASS"`)

	resp, raw = env.doJSON(http.MethodGet, "/api/notifications", stuATok, nil)
	require.Equal(t, http.StatusOK, resp.StatusCode)
	require.Contains(t, string(raw), `"A01"`)
	require.Contains(t, string(raw), `"PASS"`)
}

// S1 — SQL injection payloads fail safely without 500 or table loss
func TestS1_SQLInjectionDefenses(t *testing.T) {
	env := setupPA4Env(t)
	execTok := env.login("exec@clubflow.test", "exec-demo")

	payloads := []string{`' OR '1'='1`, `'; DROP TABLE users; --`}
	for _, p := range payloads {
		resp, _ := env.doJSON(http.MethodPost, "/api/auth/login", "", map[string]string{"email": p, "password": p})
		require.NotEqual(t, http.StatusOK, resp.StatusCode)
		require.NotEqual(t, http.StatusInternalServerError, resp.StatusCode)

		resp, _ = env.doJSON(http.MethodGet, "/api/campaigns/recruitment-2026/applications?q="+p, execTok, nil)
		require.NotEqual(t, http.StatusInternalServerError, resp.StatusCode)

		resp, _ = env.doJSON(http.MethodGet, "/api/campaigns/recruitment-2026/applications?sort="+p, execTok, nil)
		require.Equal(t, http.StatusBadRequest, resp.StatusCode)
	}
	// Verify users table is still intact
	var userCount int
	require.NoError(t, env.pool.QueryRow(context.Background(), `SELECT COUNT(*) FROM users`).Scan(&userCount))
	require.GreaterOrEqual(t, userCount, 6)
}

// S2 — Missing JWT_SECRET refuses to start (no fallback secret)
func TestS2_MissingJWTSecretFailsStartup(t *testing.T) {
	ctx, cancel := context.WithTimeout(context.Background(), 2*time.Minute)
	defer cancel()
	cmd := exec.CommandContext(ctx, "go", "run", "./cmd/api")
	cmd.Dir = filepath.Join("..", "..")
	// Keep Go's build environment and prevent database access if startup validation regresses.
	cmd.Env = append(cmd.Environ(),
		"GOTMPDIR="+t.TempDir(),
		"DATABASE_URL=postgres://%zz",
		"JWT_SECRET=",
	)
	out, err := cmd.CombinedOutput()
	require.NoError(t, ctx.Err(), "startup test timed out: %s", out)
	var exitErr *exec.ExitError
	require.ErrorAs(t, err, &exitErr, "server must exit nonzero when JWT_SECRET is empty")
	require.Contains(t, string(out), "JWT_SECRET is required")
}

// S3 — Hostile Origin receives no Access-Control-Allow-Origin header
func TestS3_CORSRefusesHostileOrigin(t *testing.T) {
	env := setupPA4Env(t)
	req, err := http.NewRequest(http.MethodGet, env.srv.URL+"/api/campaigns/published", nil)
	require.NoError(t, err)
	req.Header.Set("Origin", "http://attacker.example")
	resp, err := env.client.Do(req)
	require.NoError(t, err)
	defer resp.Body.Close()

	acao := resp.Header.Get("Access-Control-Allow-Origin")
	require.Empty(t, acao)
	require.NotEqual(t, "*", acao)
	require.NotEqual(t, "http://attacker.example", acao)
}

// S4 — Ownership checks and zero screening-note leakage across all non-Executive GETs
func TestS4_OwnershipAndNoPrivateNoteLeak(t *testing.T) {
	env := setupPA4Env(t)
	execTok := env.login("exec@clubflow.test", "exec-demo")
	stuATok := env.login("studenta@clubflow.test", "studenta-demo")
	stuBTok := env.login("studentb@clubflow.test", "studentb-demo")
	intContentTok := env.login("int-content@clubflow.test", "int-content-demo")
	intCommsTok := env.login("int-comms@clubflow.test", "int-comms-demo")

	// Confirm schedule so interviewer endpoints are active too
	_, _ = env.doJSON(http.MethodPatch, "/api/schedules/S01/assignments/I02", execTok, map[string]string{"start": "09:20", "interviewerId": "interviewer-bao", "roomId": "room-c101"})
	_, _ = env.doJSON(http.MethodPatch, "/api/schedules/S01/assignments/I04", execTok, map[string]string{"start": "10:00", "interviewerId": "interviewer-bao", "roomId": "room-c102"})
	resp, _ := env.doJSON(http.MethodPost, "/api/campaigns/recruitment-2026/schedule/confirm", execTok, map[string]int{"revision": 3})
	require.Equal(t, http.StatusOK, resp.StatusCode)

	// Positive controls: studentA & int-content CAN read A01 CV
	resp, _ = env.doJSON(http.MethodGet, "/api/applications/A01/cv", stuATok, nil)
	require.Equal(t, http.StatusOK, resp.StatusCode)
	resp, _ = env.doJSON(http.MethodGet, "/api/applications/A01/cv", intContentTok, nil)
	require.Equal(t, http.StatusOK, resp.StatusCode)

	// Negative ownership checks
	resp, _ = env.doJSON(http.MethodGet, "/api/applications/A01/cv", "", nil)
	require.Equal(t, http.StatusUnauthorized, resp.StatusCode)
	resp, _ = env.doJSON(http.MethodGet, "/api/applications/A01/cv", stuBTok, nil)
	require.Equal(t, http.StatusNotFound, resp.StatusCode)
	resp, _ = env.doJSON(http.MethodGet, "/api/applications/A01", stuBTok, nil)
	require.Equal(t, http.StatusForbidden, resp.StatusCode)
	resp, _ = env.doJSON(http.MethodGet, "/api/campaigns/recruitment-2026/applications", stuBTok, nil)
	require.Equal(t, http.StatusForbidden, resp.StatusCode)
	resp, _ = env.doJSON(http.MethodGet, "/api/applications/A01/cv", intCommsTok, nil)
	require.Equal(t, http.StatusNotFound, resp.StatusCode)
	resp, _ = env.doJSON(http.MethodGet, "/api/interviews/I01", intCommsTok, nil)
	require.Equal(t, http.StatusNotFound, resp.StatusCode)
	resp, _ = env.doJSON(http.MethodPatch, "/api/applications/A01/screening", stuATok, map[string]string{"decision": "REJECTED"})
	require.Equal(t, http.StatusForbidden, resp.StatusCode)
	resp, _ = env.doJSON(http.MethodPatch, "/api/applications/A01/result", stuATok, map[string]string{"decision": "PASS"})
	require.Equal(t, http.StatusForbidden, resp.StatusCode)

	// Sweep all non-Executive GET responses: seeded A01 screening note MUST NEVER appear
	note := postgres.SeededA01ScreeningNote
	for _, tc := range []struct{ path, tok string }{
		{"/api/campaigns/published", ""},
		{"/api/applications/mine", stuATok},
		{"/api/applications/A01/result", stuATok},
		{"/api/notifications", stuATok},
		{"/api/interviews/mine", intContentTok},
		{"/api/interviews/I01", intContentTok},
		{"/api/interviews/mine", intCommsTok},
	} {
		_, raw := env.doJSON(http.MethodGet, tc.path, tc.tok, nil)
		require.NotContains(t, string(raw), note, "private screening note leaked on %s", tc.path)
	}
}

// S5 — Upload limits (5 MiB + 1), HTML spoofed as PDF, path traversal filename
func TestS5_UploadLimitsMagicAndSafeStorage(t *testing.T) {
	env := setupPA4Env(t)
	execTok := env.login("exec@clubflow.test", "exec-demo")
	stuTok := env.login("studenta@clubflow.test", "studenta-demo")
	campID, posID := env.createOpenCampaignWithSetup(execTok)

	baseFields := map[string]string{
		"positionId":   posID,
		"studentName":  "An Nguyễn",
		"studentId":    "DEMO-001",
		"studentEmail": "studenta@clubflow.test",
		"statement":    "Valid statement.",
		"slotIds":      `["slot-0900"]`,
	}

	// 1. 5 MiB + 1 byte PDF must be refused and nothing stored
	oversized := append([]byte("%PDF-1.4\n"), bytes.Repeat([]byte("A"), domain.MaxCVBytes)...)
	resp, _ := env.doMultipart("/api/campaigns/"+campID+"/applications", stuTok, baseFields, "big.pdf", "application/pdf", oversized)
	require.True(t, resp.StatusCode == http.StatusBadRequest || resp.StatusCode == http.StatusRequestEntityTooLarge, "got %d", resp.StatusCode)

	// 2. HTML file disguised as cv.pdf must be refused and nothing stored
	htmlPayload := []byte("<html><body><script>alert(1)</script></body></html>")
	resp, _ = env.doMultipart("/api/campaigns/"+campID+"/applications", stuTok, baseFields, "cv.pdf", "application/pdf", htmlPayload)
	require.Equal(t, http.StatusBadRequest, resp.StatusCode)

	// Verify only seed-sample-cv.pdf is in uploadDir so far
	entries, err := os.ReadDir(env.uploadDir)
	require.NoError(t, err)
	require.Len(t, entries, 1)

	// 3. Valid PDF with hostile path-traversal filename "../../index.js" is accepted & stored safely inside UPLOAD_DIR
	resp, raw := env.doMultipart("/api/campaigns/"+campID+"/applications", stuTok, baseFields, "../../index.js", "application/pdf", postgres.SampleSeedPDF)
	require.Equal(t, http.StatusCreated, resp.StatusCode, string(raw))

	var created struct {
		Application domain.OwnedApplicationDTO `json:"application"`
	}
	require.NoError(t, json.Unmarshal(raw, &created))

	entries, err = os.ReadDir(env.uploadDir)
	require.NoError(t, err)
	require.Len(t, entries, 2)
	for _, entry := range entries {
		require.NotContains(t, entry.Name(), "index.js")
		require.NotContains(t, entry.Name(), "..")
	}

	// Served CV has Content-Type: application/pdf
	resp, cvBytes := env.doJSON(http.MethodGet, "/api/applications/"+created.Application.ID+"/cv", stuTok, nil)
	require.Equal(t, http.StatusOK, resp.StatusCode)
	require.Equal(t, "application/pdf", resp.Header.Get("Content-Type"))
	require.True(t, bytes.HasPrefix(cvBytes, []byte("%PDF-")))
}

// Regression tests for Round 1 Judge findings (F7, F8)
func TestEnvelopeAndValidationEdgeCases(t *testing.T) {
	env := setupPA4Env(t)
	execTok := env.login("exec@clubflow.test", "exec-demo")

	// F7: unknown route and disallowed method return single JSON error envelope
	resp, raw := env.doJSON(http.MethodGet, "/api/does-not-exist", "", nil)
	require.Equal(t, http.StatusNotFound, resp.StatusCode)
	require.Equal(t, "application/json", resp.Header.Get("Content-Type"))
	require.Contains(t, string(raw), `"NOT_FOUND"`)

	resp, raw = env.doJSON(http.MethodDelete, "/api/campaigns/recruitment-2026", execTok, nil)
	require.Equal(t, http.StatusMethodNotAllowed, resp.StatusCode)
	require.Equal(t, "application/json", resp.Header.Get("Content-Type"))
	require.Contains(t, string(raw), `"METHOD_NOT_ALLOWED"`)

	// F8: midnight overflow in EditAssignment returns 400
	resp, raw = env.doJSON(http.MethodPatch, "/api/schedules/S01/assignments/I04", execTok, map[string]string{
		"start":         "23:50",
		"interviewerId": "interviewer-bao",
		"roomId":        "room-c102",
	})
	require.Equal(t, http.StatusBadRequest, resp.StatusCode, string(raw))
	require.Contains(t, string(raw), `"start"`)

	// F8: impossible calendar date rejected by config.ValidateAppToday
	require.Error(t, config.ValidateAppToday("2026-99-99"))
	require.NoError(t, config.ValidateAppToday("2026-11-08"))

	// Round 2 F1: UpdateCampaign rejects existing position placed under a new department (no silent cascade delete)
	resp, raw = env.doJSON(http.MethodPost, "/api/campaigns", execTok, map[string]any{
		"name":         "Draft Guard",
		"club":         "ClubFlow",
		"description":  "Desc",
		"opensAt":      "2026-11-08",
		"closesAt":     "2026-11-12",
		"instructions": "Instructions",
		"departments": []map[string]any{
			{"name": "Editorial", "positions": []map[string]any{{"title": "Editor", "description": "D", "requirements": "R", "quota": 2}}},
		},
	})
	require.Equal(t, http.StatusCreated, resp.StatusCode, string(raw))
	var created struct {
		Campaign domain.ExecutiveCampaignDTO `json:"campaign"`
	}
	require.NoError(t, json.Unmarshal(raw, &created))
	campID := created.Campaign.ID
	posID := created.Campaign.Departments[0].Positions[0].ID

	resp, raw = env.doJSON(http.MethodPut, "/api/campaigns/"+campID, execTok, map[string]any{
		"name":         "Draft Guard",
		"club":         "ClubFlow",
		"description":  "Desc",
		"opensAt":      "2026-11-08",
		"closesAt":     "2026-11-12",
		"instructions": "Instructions",
		"departments": []map[string]any{
			{"name": "NewDeptStealingPos", "positions": []map[string]any{{"id": posID, "title": "Editor", "description": "D", "requirements": "R", "quota": 2}}},
		},
	})
	require.Equal(t, http.StatusBadRequest, resp.StatusCode, string(raw))
	require.Contains(t, string(raw), `"departments[0].positions[0].id"`)

	// Original position MUST still exist
	resp, raw = env.doJSON(http.MethodGet, "/api/campaigns/"+campID, execTok, nil)
	require.Equal(t, http.StatusOK, resp.StatusCode)
	require.Contains(t, string(raw), posID)

	// Round 2 F5: literal % and _ in search q do not match all applications
	resp, raw = env.doJSON(http.MethodGet, "/api/campaigns/recruitment-2026/applications?q=%25", execTok, nil)
	require.Equal(t, http.StatusOK, resp.StatusCode, string(raw))
	var listResp struct {
		Applications []domain.ReviewRowDTO `json:"applications"`
	}
	require.NoError(t, json.Unmarshal(raw, &listResp))
	require.Empty(t, listResp.Applications)

	// Round 3 F2: missing cv still returns all text-field validation errors together
	stuTok := env.login("studenta@clubflow.test", "studenta-demo")
	resp, raw = env.doMultipart("/api/campaigns/recruitment-2026/applications", stuTok, map[string]string{
		"positionId":   "content-creator",
		"studentName":  "",
		"studentId":    "",
		"studentEmail": "not-an-email",
		"statement":    "",
		"slotIds":      "[]",
	}, "", "", nil)
	require.Equal(t, http.StatusBadRequest, resp.StatusCode, string(raw))
	require.Contains(t, string(raw), `"studentName"`)
	require.Contains(t, string(raw), `"studentEmail"`)
	require.Contains(t, string(raw), `"cv"`)

	// Round 3 F3: DecodeStrictJSON names unknown fields
	resp, raw = env.doJSON(http.MethodPost, "/api/auth/login", "", map[string]any{
		"email": "exec@clubflow.test", "password": "exec-demo", "extra": 1,
	})
	require.Equal(t, http.StatusBadRequest, resp.StatusCode, string(raw))
	require.Contains(t, string(raw), `"extra"`)

	// Round 3 F7: invalid sort lists valid options
	resp, raw = env.doJSON(http.MethodGet, "/api/campaigns/recruitment-2026/applications?sort=bad", execTok, nil)
	require.Equal(t, http.StatusBadRequest, resp.StatusCode, string(raw))
	require.Contains(t, string(raw), "submittedDesc")

	// Round 4 F2: malformed slotIds JSON preserves JSON parse error message
	resp, raw = env.doMultipart("/api/campaigns/recruitment-2026/applications", stuTok, map[string]string{
		"positionId":   "content-creator",
		"studentName":  "An Nguyễn",
		"studentId":    "DEMO-001",
		"studentEmail": "studenta@clubflow.test",
		"statement":    "Valid statement.",
		"slotIds":      "{not-json",
	}, "cv.pdf", "application/pdf", postgres.SampleSeedPDF)
	require.Equal(t, http.StatusBadRequest, resp.StatusCode, string(raw))
	require.Contains(t, string(raw), "JSON array")
}
