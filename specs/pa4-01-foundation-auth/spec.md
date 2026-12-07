# Specification: PA4-01 Backend Foundation, PostgreSQL 17 Schema, Seed & JWT Auth

**Module IDs:** PA4 Foundation, M01, M02  
**Constitutional Authority:** `.specify/memory/constitution.md` (Articles I, II, IV, VII, VIII, IX, X)  
**HTTP Contract:** `docs/api/README.md`, `docs/api/01-auth.md`  
**Mappings:** C2/F2, S1, S2, S3, S4

## 1. Business Problem & Actors
ClubFlow needs a real persistent Go backend replacing the PA3 in-memory mock while keeping the exact `/api` HTTP contract and zero frontend endpoint rewrites.
- **Actors:** `Visitor` (anonymous), `Executive`, `Applicant`, `Interviewer`.
- **Ownership Boundary:** Shared backend core (`server/migrations`, `server/internal/config`, `server/internal/auth`, `server/internal/httpapi`, `server/cmd/api`, `server/cmd/seed`).

## 2. Typed Inputs & Outputs
- **Startup Environment:**
  - `DATABASE_URL` (required, PostgreSQL 17 connection string)
  - `JWT_SECRET` (required, min 16 chars recommended, non-empty; **missing causes immediate nonzero exit, no fallback**)
  - `PORT` (optional, default `3001`)
  - `UPLOAD_DIR` (optional, default `./uploads` outside source tree)
  - `APP_TODAY` (optional, `YYYY-MM-DD`, default `2026-11-08` for deterministic grading clock)
  - `CORS_ORIGIN` (optional; if unset, no `Access-Control-Allow-Origin` header is emitted)
- **`GET /api/ready`:** `200 {"status":"ready"}` when PostgreSQL responds; `503 {"status":"unavailable"}` otherwise.
- **`POST /api/auth/login`:**
  - Input: `{"email": string (<=254), "password": string (1..128)}`, reject unknown fields.
  - Output `200`: `{"token": string, "user": {"id": string, "name": string, "role": "executive"|"applicant"|"interviewer"}}`.
  - Errors: `400 VALIDATION_ERROR` (per-field `fields`), `401 UNAUTHENTICATED`.
- **Single Error Envelope:** `{"error":{"code":string,"message":string,"fields":{},"details":{}}}`. No stack traces, SQL errors, or internal notes.

## 3. State Transitions & Security Invariants
- **JWT:** HMAC-SHA256 (`HS256`) signed with `JWT_SECRET`, expiry <= 24h; rejects missing, malformed, wrong-alg, tampered, and expired tokens with `401 UNAUTHENTICATED`.
- **Role Resolution:** Always derived from validated JWT + database user record, never from request body.
- **Passwords:** Stored as `bcrypt` hashes (`golang.org/x/crypto/bcrypt`).
- **Deterministic Seed (`cmd/seed`):** Idempotent from empty DB or already-seeded DB; creates `exec`, `studentA` (A01 Content, A02 Communications), `studentB` (A03 Content), `int-content` (`interviewer-mai`), `int-comms` (`interviewer-bao`), `int-flex` (`interviewer-linh`), campaign `recruitment-2026`, setup, rooms `room-c101`/`room-c102`, draft schedule `S01` (`I01`–`I05`), and private screening note on A01.

## 4. Acceptance Scenarios (Given / When / Then)
- **Given** `JWT_SECRET` is unset, **When** `clubflow-api` starts, **Then** process exits nonzero with a clear message and never binds the port (S2).
- **Given** a seeded DB, **When** `POST /api/auth/login` is called with `studenta@clubflow.test` / `studenta-demo`, **Then** `200` returns a signed JWT and `{id:"u-studenta", name:"An Nguyễn", role:"applicant"}`.
- **Given** SQL injection payload `' OR '1'='1` in `email`, **When** `POST /api/auth/login` is called, **Then** `400` or `401` is returned, never `200` or `500` (S1).
- **Given** `Origin: http://attacker.example`, **When** any `/api/*` endpoint is called without matching `CORS_ORIGIN`, **Then** no `Access-Control-Allow-Origin` header is returned (S3).
- **Given** an empty DB, **When** `clubflow-seed` runs twice in a row, **Then** both exit `0` and row counts/IDs are identical.

## 5. Non-Goals & Definition of Done
- **Non-Goals:** Self-signup, password reset, university SSO, OAuth, ORM usage.
- **DoD:** `go test -p 1 -count=1 ./...` passes `TestS1`, `TestS2`, `TestS3`, `TestAuthLogin`, and idempotent seed tests against PostgreSQL 17; `go vet ./...` and `gofmt -l server` clean.
