# Plan: PA4-05 Interviews, Assessments, Results, Notifications & Offline Ops

## 1. Service & Persistence
- `server/internal/service/interview_service.go`: confirmed-only lookup, completion check (`today > assignment.date`), transactional single-assessment insert (`UNIQUE(assignment_id)`).
- `server/internal/service/result_service.go`: Executive list, transactional `RecordResult` (requires assessment, refuses if published), transactional `PublishResult` (checks `expectedDecision`, sets `published_at`, inserts `notifications` row idempotently), owner-scoped `GetResult` and `ListNotifications`.

## 2. Offline Docker & Documentation
- `server/Dockerfile`: pinned `golang:1.26-bookworm`, downloads deps during build (`go mod download`), builds `/usr/local/bin/clubflow-api` and `/usr/local/bin/clubflow-seed`, sets `GOPROXY=off GOSUMDB=off GOTOOLCHAIN=local` in final image so `go test -p 1 -count=1 -timeout 4m ./...` runs completely offline.
- `BACKEND.md`: Team, How to run (Go + Docker offline commands + env vars), Demo accounts table, Data model, R1–R8 & S1–S5 enforcement/test table, A01 internal screening note text.
- `server/.env.example`: `PORT`, `DATABASE_URL`, `TEST_DATABASE_URL`, `JWT_SECRET`, `UPLOAD_DIR`, `APP_TODAY`, `CORS_ORIGIN` (placeholders only).
