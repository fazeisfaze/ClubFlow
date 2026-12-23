# ClubFlow PA4 Go Backend

## 1. Team

- Huynh Thanh Phuc — 24127105
- Nguyen Diep Than — 24127120

## 2. How to run it

- **Stack:** Go 1.26 (`github.com/go-chi/chi/v5`, `github.com/jackc/pgx/v5/pgxpool`, `golang.org/x/crypto/bcrypt`, `github.com/stretchr/testify`) and **PostgreSQL 17** (lecturer-approved Go backend exception recorded in `.specify/memory/constitution.md`).
- **Environment variables (`server/.env.example`):**
  - `PORT`: HTTP listen port (default `3001`, binds `0.0.0.0:$PORT`).
  - `DATABASE_URL`: PostgreSQL 17 connection string (required).
  - `TEST_DATABASE_URL`: Disposable empty PostgreSQL 17 connection string for integration tests.
  - `JWT_SECRET`: Required HS256 signing secret — **no fallback secret**; missing value exits nonzero at startup.
  - `UPLOAD_DIR`: Local directory outside source tree where uploaded PDFs are stored under random server-generated keys (default `<os.TempDir()>/clubflow-uploads`, e.g., `/tmp/clubflow-uploads` on Linux).
  - `APP_TODAY`: Optional `YYYY-MM-DD` deterministic grading clock in `Asia/Ho_Chi_Minh` (default `2026-11-08`).
  - `CORS_ORIGIN`: Optional explicit allowed origin; when unset, no `Access-Control-Allow-Origin` header is emitted.

### Local run (PostgreSQL 17 via Docker)

```sh
docker run -d --rm --name clubflow-postgres \
  -e POSTGRES_USER=clubflow -e POSTGRES_PASSWORD=clubflow \
  -e POSTGRES_DB=clubflow_dev -p 127.0.0.1:55432:5432 postgres:17
# Wait until Postgres is ready, then create the separate disposable test database
docker exec clubflow-postgres psql -U clubflow -d clubflow_dev -c "CREATE DATABASE clubflow_test;"

cd server
cp .env.example .env
# Edit .env with real local DATABASE_URL, TEST_DATABASE_URL (disposable DB; go test resets it), and a random JWT_SECRET
set -a; . ./.env; set +a

# TEST (unit tests without DB; add -tags integration for full R1-R8/S1-S5 PostgreSQL 17 suite)
go test -race -tags integration -p 1 -count=1 -timeout 4m ./...
# SEED (idempotent deterministic grading data)
go run ./cmd/seed
# START (bind 0.0.0.0:$PORT)
go run ./cmd/api
```

### Verify & connect frontend

```sh
# Health / readiness check
curl -i http://127.0.0.1:3001/api/ready

# Contract replay against freshly seeded Go API (from repository root)
node tools/contract-check.mjs --base http://127.0.0.1:3001

# Run PA3 React client against the Go API (Vite proxies /api -> http://localhost:3001)
cd client && npm run preview
```

### Offline Docker grading image (`server/Dockerfile`)

```sh
# Build image once with network access
docker build -t clubflow-server ./server

# Inside the prepared grading image (/app), offline (GOPROXY=off, GOSUMDB=off, GOTOOLCHAIN=local):
# TEST (empty PostgreSQL 17 database)
go test -tags integration -p 1 -count=1 -timeout 4m ./...
# SEED (deterministic grading data; repeatable)
/usr/local/bin/clubflow-seed
# START (bind 0.0.0.0:$PORT)
/usr/local/bin/clubflow-api
```

### Run PA4 checks from the 100x ledger

Set `TEST_DATABASE_URL` to a disposable PostgreSQL 17 database before running a `pa4-*` property. The integration fixtures reset that database. Keep it separate from the development database and run ledger checks sequentially. The ledger enables the `integration` build tag so the selected HTTP tests are included.

The ledger uses POSIX shell syntax. On Windows, set `ComSpec` to the installed Git Bash executable for the PowerShell session and invoke the 100x `bin/100x.mjs` entry point with `node`. Set `BROWSER_EXECUTABLE` for the PA3 browser checks if Playwright's bundled Chromium is unavailable.

## 3. Demo accounts

| Name in examples | Role | Email | Password |
|---|---|---|---|
| `exec` | Executive | `exec@clubflow.test` | `exec-demo` |
| `studentA` | Applicant (owns A01 Content, A02 Communications) | `studenta@clubflow.test` | `studenta-demo` |
| `studentB` | Applicant (owns A03 Content) | `studentb@clubflow.test` | `studentb-demo` |
| `int-content` | Interviewer (Content Creator) | `int-content@clubflow.test` | `int-content-demo` |
| `int-comms` | Interviewer (Communications) | `int-comms@clubflow.test` | `int-comms-demo` |
| `int-flex` | Interviewer (Content Creator & Communications) | `int-flex@clubflow.test` | `int-flex-demo` |

**Seeded internal screening note on A01 (Executive-only, never leaked to Applicant or Interviewer):**
```text
INTERNAL_NOTE_A01: Strong portfolio and consistent club editorial experience; verify availability for both roles.
```

## 4. Data model

### Post-course Applicant registration

For Railway, import the [frontend dotenv template](deploy/railway/frontend.env.example) into the frontend service and the [backend dotenv template](deploy/railway/backend.env.example) into the Go service using **Variables → Raw Editor**. The service root directories are `/client` and `/server`. Check the service names in the Railway references, the frontend public domain and the existing database connection before applying changes. Preserve an existing `JWT_SECRET` to keep active sessions valid. To keep CV uploads across deployments, attach a volume to the backend and set `UPLOAD_DIR` inside its mount.

PostgreSQL stores each Applicant and either its bcrypt password hash or its verified Google identity. API startup runs the versioned migration. Verify a populated upgrade on a database copy and **never run the fixture seed on Railway or a shared database**. The seed resets data.

Set `AUTH_PUBLIC_ORIGIN` to the exact frontend origin with no trailing slash. On Railway use the frontend HTTPS URL and point `DATABASE_URL` to the intended PostgreSQL service. Set `AUTH_EMAIL_CODE_SECRET` to a dedicated random secret of at least 32 bytes. Email signup needs `AUTH_EMAIL_SIGNUP_ENABLED=true`, a Resend API key in `REGISTRATION_MAIL_API_KEY` and an authorized `REGISTRATION_MAIL_FROM` sender.

Google needs a Web client with the exact redirect URI `<AUTH_PUBLIC_ORIGIN>/api/auth/google/callback`. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` on the Go service. Enable returning Google sign-in with `AUTH_GOOGLE_ENABLED=true` and first-time Google signup separately with `AUTH_GOOGLE_SIGNUP_ENABLED=true`. Keep both signup flags off until the migration and staging checks pass. Registration throttles use the API connection peer. Clients sharing a reverse proxy can share its quota.

See the [registration contract](docs/api/account-registration.md) and [staging checks](specs/030-applicant-registration/quickstart.md).

Set the optional backend-only `AUTH_EXECUTIVE_INVITES` variable to a JSON object mapping each invited email address to its own random invitation code (32–128 characters). Email signup requires that same address and code plus normal mailbox verification. Google signup requires the code and an eligible Google account whose verified address matches the invitation. Remove an entry to revoke unused invitations for that address. Existing accounts retain their assigned role. An empty or invalid configuration keeps Executive registration disabled.

PostgreSQL 17 schema defined in `server/migrations/001_init.sql`:

- `app_meta(key, value)` — stores deterministic grading clock (`today`).
- `users(id, handle, email, password_hash, name, role, resource_id)` — bcrypt-hashed accounts and server-trusted roles.
- `campaigns(id, name, club, description, opens_at, closes_at, instructions, state, is_discoverable)` — linked 1:N to `departments(id, campaign_id, name, sort_order)` and `positions(id, department_id, campaign_id, title, description, requirements, quota, sort_order)`.
- `rooms(id, name)` and `room_availability(room_id, avail_date, start_time, end_time)`.
- `interview_setups(campaign_id, interview_date, duration_minutes)` linked to `club_slots(campaign_id, id, start_time, end_time)`, `setup_rooms`, `setup_interviewers`, `setup_interviewer_positions`, and `setup_interviewer_slots`.
- `applications(id, campaign_id, position_id, applicant_user_id, applicant_id, student_name, student_id, student_email, statement, screening_status, submitted_at)` with `UNIQUE(campaign_id, position_id, applicant_user_id)`, linked to `application_slots`, `cv_files(application_id, storage_key, original_name, mime_type, size_bytes)`, and `screening_notes(application_id, note)`.
- `schedules(id, campaign_id, status, revision, stale, schedule_date, window_start, window_end, duration_minutes)` linked 1:N to `schedule_assignments(id, schedule_id, application_id, interviewer_id, room_id, assign_date, start_time, end_time, status, reason)`.
- `assessments(id, assignment_id, application_id, interviewer_id, feedback, submitted_at)` with `UNIQUE(assignment_id)`.
- `results(application_id, decision, published_at)` and `notifications(id, applicant_user_id, application_id, position_id, decision, published_at)`.

## 5. Rules and security checks

| ID | Server enforcement | Proving test (`server/internal/app/pa4_integration_test.go`) |
|---|---|---|
| **R1** | `server/internal/domain/campaign.go` (`ValidateCampaignPublish`), `server/internal/service/campaign_service.go` (`PublishCampaign`) | `TestR1_CampaignPublishValidation` |
| **R2** | `server/internal/domain/application.go` (`ValidateApplicationInput`), `server/internal/service/application_service.go` (`SubmitApplication`) | `TestR2_ApplicationValidationBeforeStore` |
| **R3** | `server/migrations/001_init.sql` (`UNIQUE(campaign_id,position_id,applicant_user_id)`), `server/internal/service/application_service.go` | `TestR3_OneApplicationPerPosition` |
| **R4** | `server/internal/service/application_service.go` (`UpdateScreeningDecision`, `UpdateScreeningNote`) | `TestR4_DecisionChangesOneApplication` |
| **R5** | `server/internal/domain/schedule.go` (`GenerateSchedule`), `server/internal/service/schedule_service.go` | `TestR5_ScheduleGenerationRules` |
| **R6** | `server/internal/domain/schedule.go` (`ReviewSchedule`, `Overlaps`), `server/internal/service/schedule_service.go` (`EditAssignment`) | `TestR6_EditRevalidationConflicts` |
| **R7** | `server/internal/domain/schedule.go` (`ReviewSchedule`), `server/internal/service/schedule_service.go` (`ConfirmSchedule`) | `TestR7_ConfirmConditionsAndFreeze` |
| **R8** | `server/internal/service/interview_result_service.go` (`SubmitAssessment`, `RecordResult`, `PublishResult`, `ListNotifications`) | `TestR8_AssessmentsResultsAndNotifications` |
| **S1** | `server/internal/repo/postgres/store.go` (`ReviewSortClause` allowlist + `$1..$n` pgx placeholders everywhere) | `TestS1_SQLInjectionDefenses` |
| **S2** | `server/internal/config/config.go` (`Load` requires non-empty `JWT_SECRET`, no fallback) | `TestS2_MissingJWTSecretFailsStartup` |
| **S3** | `server/internal/httpapi/response.go` (`CORSMiddleware` emits no `*` and no echo of unknown `Origin`) | `TestS3_CORSRefusesHostileOrigin` |
| **S4** | `server/internal/httpapi/response.go` (`RequireAuth`), `server/internal/service/application_service.go` (`ReadCV`, `ListMyApplications`), `interview_result_service.go` | `TestS4_OwnershipAndNoPrivateNoteLeak` |
| **S5** | `server/internal/domain/application.go` (`HasPDFMagic`, `MaxCVBytes`), `server/internal/storage/local_fs.go` (`SavePDF`) | `TestS5_UploadLimitsMagicAndSafeStorage` |
