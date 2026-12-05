# Plan: PA4-03 Applications, Safe CV Upload & Executive Screening

## 1. Domain & Storage Design
- `server/internal/domain/application.go`: pure validators for statement word count (`<= 300`), `%PDF-` magic header, size limits, email/field checks, and CSV formula sanitization (`=`, `+`, `-`, `@` prefix escape).
- `server/internal/storage/local_fs.go`: safe local file store writing to random hex keys under `UPLOAD_DIR`, ensuring resolved path stays strictly within `UPLOAD_DIR` (`filepath.Clean` + prefix check), atomic write + cleanup on rollback.
- `server/internal/service/application_service.go`: transactional submission (check duplicate -> check open window -> store CV -> insert application + slots + cv_file; remove CV file on any error), owner-scoped `ListMine`, Executive list/detail/note/decision/CSV, role-scoped `ReadCV`.

## 2. Query Safety (S1)
- Sort allowlist map: `submittedDesc`, `submittedAsc`, `applicantAsc`, `applicantDesc` -> fixed SQL `ORDER BY` clauses with `, a.id ASC` tie-breaker.
- Search `q` bound via `$n` with `ILIKE '%' || $n || '%'`.

## 3. Verification
- Real PostgreSQL 17 HTTP tests: `TestR2_ApplicationValidation`, `TestR3_DuplicatePerPosition`, `TestR4_IndependentApplicationDecisions`, `TestS4_OwnershipAndPrivateNotes`, `TestS5_UploadSafety`.
