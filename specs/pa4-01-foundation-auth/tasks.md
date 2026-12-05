# Tasks: PA4-01 Foundation, Schema, Seed & Auth

- [ ] T1.1 Create `server/migrations/001_init.sql` covering all ClubFlow tables, foreign keys, unique indexes (`applications(campaign_id, position_id, applicant_user_id)`), and check constraints.
- [ ] T1.2 Implement `server/internal/config/config.go` with fail-closed `JWT_SECRET` and `DATABASE_URL` validation.
- [ ] T1.3 Implement `server/internal/auth/jwt.go` (HS256 JWT + bcrypt) and unit tests (`jwt_test.go`).
- [ ] T1.4 Implement `server/internal/httpapi/` (error envelope, strict JSON decoding, auth/role/CORS/recovery middleware).
- [ ] T1.5 Implement `server/internal/repo/postgres/migrate.go` and `seed.go` + `server/cmd/seed/main.go` (idempotent deterministic seed with `exec`, `studentA`, `studentB`, `int-content`, `int-comms`, `int-flex`, A01 private screening note, sample PDF in `UPLOAD_DIR`).
- [ ] T1.6 Implement `POST /api/auth/login` handler and service; verify `TestS1`, `TestS2`, `TestS3`, and login contract example.
