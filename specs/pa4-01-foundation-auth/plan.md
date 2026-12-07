# Plan: PA4-01 Backend Foundation, PostgreSQL 17 Schema, Seed & JWT Auth

## 1. Architecture & Layer Boundaries
- `server/migrations/001_init.sql` (embedded via `//go:embed` in `server/internal/repo/postgres/migrations.go`) for zero-external-tool migration execution.
- `server/internal/config/config.go`: parses env vars, enforces required `DATABASE_URL` and `JWT_SECRET`, parses `APP_TODAY` (`Asia/Ho_Chi_Minh`).
- `server/internal/auth/jwt.go`: dependency-free HMAC-SHA256 JWT sign/verify with strict `alg == "HS256"`, `exp` check (<=24h), and constant-time MAC check; bcrypt password verification.
- `server/internal/httpapi/response.go`: single JSON error envelope, strict JSON decoder (`DisallowUnknownFields`), panic recovery middleware without stack leakage, optional `CORS_ORIGIN` middleware (never `*`), and JWT auth middleware.
- `server/internal/repo/postgres/`: `pgxpool` connection, migration runner, idempotent seed runner, and parameterized SQL repositories (`$1, $2`).
- `server/cmd/api/main.go` and `server/cmd/seed/main.go`: thin composition entrypoints.

## 2. Database Schema (16 Core Tables)
`app_meta` (for `APP_TODAY` / demo clock), `users`, `campaigns`, `departments`, `positions`, `rooms`, `room_availability`, `interview_setups`, `club_slots`, `setup_rooms`, `setup_interviewers`, `setup_interviewer_positions`, `setup_interviewer_slots`, `applications`, `application_slots`, `cv_files`, `screening_notes`, `schedules`, `schedule_assignments`, `assessments`, `results`, `notifications`.

## 3. Test Layers
- Unit tests (`server/internal/auth/jwt_test.go`): valid/expired/tampered/wrong-alg JWTs.
- Real PostgreSQL 17 HTTP integration tests (`server/internal/app/pa4_integration_test.go`): `TestS1_SQLInjection`, `TestS2_MissingJWTSecret`, `TestS3_CORSHeaderRejected`, `TestAuth_LoginAndTokens`, `TestSeed_Idempotent`.

## 4. Risks & Rollback
- Risk: clock drift between `APP_TODAY` and `demo/close-applications` / `demo/complete-interviews`. Mitigation: store mutable demo clock in `app_meta` initialized from `APP_TODAY` (default `2026-11-08`).
- Rollback: branch-isolated on `100x/pa4-go-backend`; migrations are idempotent (`CREATE TABLE IF NOT EXISTS`).
