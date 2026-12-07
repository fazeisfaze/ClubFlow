# ClubFlow Project Rules

## Stack and Architecture

- Follow `.specify/memory/constitution.md`, `REQUIREMENT.md`, and the ClubFlow final project brief. Deliver C1–C11 through app navigation while preserving PA2 evidence and the ordered compatibility routes `#/campaign`, `#/applications`, `#/schedule`.
- **Frontend (`client/`):** React 19, Vite 7, locally compiled Tailwind CSS 4, and React Router 7 (`HashRouter`). Keep `client/dist/` in the submission. Use relative `/api` requests through M01, shared role-aware session state, native labeled forms, loading/error-with-Retry/empty states, and preserved input on errors.
- **Backend (`server/`):** Go 1.26, Chi v5 (`github.com/go-chi/chi/v5`), `pgx/v5`, `bcrypt`, `testify`, and PostgreSQL 17 (lecturer-approved Go backend exception in `.specify/memory/constitution.md`). Schema lives in `server/migrations/001_init.sql`; seed via `go run ./cmd/seed`; run via `go run ./cmd/api`.
- **PA3 Mock (`mock/`):** Node-only mock (`node mock/server.mjs`, default port `3001`, `MOCK_MODE` in `normal|slow|error|empty`).
- **Contract (`docs/api/`):** Review and commit interface changes before provider and consumer changes. Follow Red–Green–Refactor for new behavior.

## Domain Invariants

- Preserve fixture dates, identities, and totals. Scope applicant data and results by application ownership, executive notes by role, and interviewer CV access by assignment.
- Schedule only shortlisted applications. Every schedule generation, edit, and confirmation check must verify applicant, interviewer, room, qualification, availability, and shared calendar occupancy across campaigns inside a database transaction/advisory lock before confirming. Confirmed campaign configuration and schedules are read-only.

## Gate Commands (same as `HARNESS.md` and `.github/workflows/ci.yml`)

- **Frontend (repository root):** `npm ci`, `npm ci --prefix client`, `npm run format:check`, `npm run lint`, `PA3_FULL_REPLAY=1 npm test`, `npm run test:client`, `npm run build`, and (with Chromium installed) `npm run test:browser`, `node scripts/check-pa3-a-campaign.mjs`, `node scripts/check-public-campaign.mjs`, `for mode in normal slow error empty; do MOCK_MODE="$mode" node scripts/check-pa3.mjs; done`.
- **Backend (`server/`):** `gofmt -l .` (must be empty), `go vet -tags integration ./...`, `go test -race -count=1 -timeout 4m ./...`, `go test -race -tags integration -p 1 -count=1 -timeout 4m ./...` (with `TEST_DATABASE_URL` pointing to a disposable PostgreSQL 17 `clubflow_test` DB), `go build ./...`.
- **Automation (repository root):** `go run github.com/rhysd/actionlint/cmd/actionlint@v1.7.11` and `for s in .specify/scripts/bash/*.sh; do bash -n "$s" || exit 1; done`.

## Conventions and Workflow

- Use `<type>/<short-description>` branches and Conventional Commits PR titles targeting `main` or `staging`; require peer review and green CI before merge. Keep evidence and Git chronology intact.
- Write all submission documents (`HARNESS.md`, `AI-LOG.md`, `BACKEND.md`, `FRONTEND.md`, `SELF_ASSESSMENT_REPORT.md`) in English. UI text may be Vietnamese.

## Never

- Never commit `.env` or any live secret/credential; ship `.env.example` without real secrets, and never use a fallback default for `JWT_SECRET`.
- Never edit, `.skip`, or weaken a test, lint rule, formatter rule, or CI gate to make a check pass without a documented reason in the commit message and `HARNESS.md`.
- Never change the database schema outside `server/migrations/`.
- Never put a real student's CV or personal data in a prompt, fixture, or seed data; never store uploaded CVs inside the repository tree (`UPLOAD_DIR` must resolve outside the source tree).
- Never place PostgreSQL-dependent Go tests outside `//go:build integration` or alter committed PA3 `docs/api/` replay baselines without re-running `PA3_FULL_REPLAY=1 npm test` and `go test -race -count=1 ./...`.
- Never bypass conflict checks (applicant, interviewer, room, qualification, availability, and cross-campaign shared calendar occupancy) or mutate referenced interview slots.
- Never rewrite or delete historical `AI-LOG.md` entries from earlier milestones; append new dated entries or corrections at the end.
- Never add runtime CDNs, remote fonts, university-account verification, prohibited template footer text, or unapproved dependencies.
- Never push directly to `main`, reset/migrate a shared database, or publish applicant results without explicit human sign-off.

## PA5 harness and release

- Use the format, lint, test and build commands in [HARNESS.md](HARNESS.md). Keep local instructions aligned with CI and record actual exit statuses. Use [BACKEND.md](BACKEND.md) for Go and PostgreSQL checks.
- Keep secrets, private environment files, real student CVs and applicant data out of prompts, fixtures, Git and the submission. Use migrations for schema changes, disposable databases for checks and real fix commits for verified failures. Never skip or weaken a gate to get a pass.
- Record dated, append-only evidence in `AI-LOG.md`. Obtain the required human approval before a destructive reset, protected merge, consequential live confirmation or publication, final tag or submission.

## Continuous Task Execution Policy

When assigned a complete milestone, feature group, or implementation backlog, the agent MUST continue executing all approved, executable tasks until the applicable Definition of Done is satisfied.

Completion of an individual module, phase, commit, or partial test suite MUST NOT be treated as completion of the assigned milestone.

Ordinary technical failures MUST trigger autonomous diagnosis, implementation, correction, and verification rather than task termination.

Progress reports MUST NOT replace continued implementation.

The agent MUST maintain persistent task state and resume from the next incomplete executable task.

When context becomes limited, the agent MUST record an execution checkpoint containing completed work, current state, remaining tasks, blockers, and the next executable action.

The agent MUST NOT request repeated authorization to continue work already included in the approved task scope.

Only genuine external blockers or hard execution limitations may prevent completion. Blocked tasks MUST be isolated while independent tasks continue.

The agent MUST NOT bypass Specification First, API Contract First, Test-Driven Development, Independent Verification, Evidence Integrity, or Change Control to satisfy continuous execution.

Final completion claims MUST be supported by actual implementation and verification evidence.
