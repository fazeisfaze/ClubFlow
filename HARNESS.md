# ClubFlow — Harness and AI Dossier (PA#5)

## 1. Team

| Member | Student ID | Git Identity | Parts of ClubFlow Owned |
| --- | --- | --- | --- |
| **Huynh Thanh Phuc** | `24127105` | `fazeisfaze` / `Huỳnh Thanh Phúc` | PA#2 React + Tailwind prototype, university/dark theme & accessibility fixes; PA#3 Member B workflow (`M01` shared API transport, `M06` public campaign, scheduling/interviews/results, shared Node mock); PA#4 Go + Chi v5 + `pgx/v5` + PostgreSQL 17 backend (`server/`, `BACKEND.md`, R1–R8/S1–S5 integration tests); Final Bento-Box Modern Flat UI upgrade (PR #17, `f4191b4` / `ef7a1b0`); PA#5 CI, fresh-clone gate verification, and release evidence. |
| **Nguyen Diep Than** | `24127120` | `NDThan_Foreigner` / `NGUYEN DIEP THAN` | CI workflow & PR policy foundation (`.github/workflows/ci.yml`, `pr.yml`, `labeler.yml`, `eslint.config.js`, `.prettierrc.json`, `scripts/browser-check.mjs`, initial `HARNESS.md`); PA#3 Member A integration (Campaign Editor, Apply, Screening, `HashRouter`, full contract replay lane, integrated browser/Nu verification, slot integrity & shared calendar occupancy fixes); PA#5 Member A dossier (`specs/029-pa5-member-a-harness/`, `checks/pa5-member-a.md`, `checks/ci-runs-red-green.png`). |

---

## 2. The Gates

Every automated gate runs locally via a single documented command and runs identically in GitHub Actions (`.github/workflows/ci.yml` and `.github/workflows/pr.yml`). No gate has been weakened, skipped, or disabled to go green.

| Gate | What it checks | Tool | Command | Where it runs | Added in commit | Red run or commit (evidence it bites) |
| --- | --- | --- | --- | --- | --- | --- |
| **JS/CI Formatting** | Consistent formatting of CI, ESLint, Prettier, browser-check, and `package.json` files | Prettier 3.6 | `npm run format:check` | Local CLI, CI (`React and Tailwind`) | `be39fbc` | Local check flagged nine files in [PA#3 baseline](checks/pa3-a-baseline.md#verification-on-this-checkout); also verified with a planted formatting failure during PA#5. *(Never went red in hosted CI.)* |
| **JS/React Linting** | Unused imports, React hook/JSX errors, and JS correctness across `client/`, `src/`, `scripts/`, `tests/`, `mock/` | ESLint 9.39 + `eslint-plugin-react` | `npm run lint` | Local CLI, CI (`React and Tailwind`) | `be39fbc` | Local red run before `be39fbc` caught unused import in application review screen (`checks/ci-validation.md`); also proven in PA#5 planted-failure test. |
| **Root Unit & Contract Replay Tests** | Node transport tests, domain invariants, and full PA#3 HTTP contract replay (44 examples) | Node built-in test runner (`node --test`) | `PA3_FULL_REPLAY=1 npm test` | Local CLI, CI (`React and Tailwind`) | `be39fbc` (full replay added in `2089d13`) | Hosted CI red run `#40` (`47497353779`, commit `b1c408c`) when PA#4 `docs/api/` edits broke PA#3 replay; fixed in `c44d869` (green in CI `#42`, `47497642257`). Also stale schedule/result replay at `f3dbb3e` → `d91d9e0` and TDD RED commits `6165247`, `100f91c`, `99a9da7`, `f9ec03e`, `45cc19b`. |
| **React Component Tests** | React Router flows, Apply form validation, word/size limits, and session clearing in jsdom | Vitest + Testing Library (`client/`) | `npm run test:client` | Local CLI, CI (`React and Tailwind`) | `2089d13` | Local red runs on dual-React invalid hook error and jsdom `FormData` file-input mismatch (`AI-LOG.md`, `2026-11-30`; fixed in `b03b0e3` and `2089d13`). |
| **Production Build** | Zero-error Vite + Tailwind CSS production bundle (`client/dist/`, preserving PA#2 `dist/`) | Vite 7 + `@tailwindcss/vite` | `npm run build` | Local CLI, CI (`React and Tailwind`) | `be39fbc` | Verified on every push in CI; verbatim exit-1 failure on planted JSX syntax error captured in [checks/planted-failures.txt](checks/planted-failures.txt). |
| **Browser & Nu HTML Validation** | Renders `#/campaign`, `#/applications`, `#/schedule` at 360/768/1280 px, checks overflow/console/external requests, and runs Nu HTML Checker | Playwright 1.57 + `vnu-jar` (Java 21+) | `npm run test:browser` | Local CLI (Chromium), CI (`React and Tailwind`) | `be39fbc` | Hosted CI red run `#1` (`46247628456`, commit `be39fbc`) failed Playwright Chromium setup on Ubuntu 26.04; fixed in `4883f73` (`ubuntu-24.04`, green run `46247722787`, captured in `checks/ci-runs-red-green.png`). |
| **PA#3 Browser & Mock-Mode Walkthroughs** | End-to-end Playwright checks for Member A campaign flow, public campaign view, and Member B flow across `normal`, `slow`, `error`, and `empty` mock modes | Playwright 1.57 + Node | `node scripts/check-pa3-a-campaign.mjs`, `node scripts/check-public-campaign.mjs`, `for mode in normal slow error empty; do MOCK_MODE="$mode" node scripts/check-pa3.mjs; done` | Local CLI (Chromium), CI (`React and Tailwind`) | `2089d13` | Local red runs on unknown-route timeout and spacing-sensitive theme regression (`AI-LOG.md`, `2026-11-30`; fixed in `b03b0e3` and `2089d13`), plus Nu HTML `<dl>` validator failure during PR #17 UI review (`f4191b4`); verbatim exit-1 failure transcripts for `check-public-campaign.mjs` and `check-pa3.mjs` captured in [checks/planted-failures.txt](checks/planted-failures.txt). |
| **Go Formatting** | Canonical `gofmt` formatting across all Go packages in `server/` | `gofmt` | `cd server && test -z "$(gofmt -l .)"` | Local CLI, CI (`Chi and Testify`) | `be39fbc` | Verified on every push in CI; verbatim exit-1 failure on unformatted `internal/domain/models.go` captured in [checks/planted-failures.txt](checks/planted-failures.txt). |
| **Go Static Analysis** | Static correctness across unit and `integration`-tagged Go packages | `go vet` | `cd server && go vet -tags integration ./...` | Local CLI, CI (`Chi and Testify`) | `be39fbc` | Verified on every push in CI; verbatim exit-1 failure on self-assignment defect in `internal/app/router.go` captured in [checks/planted-failures.txt](checks/planted-failures.txt). |
| **Go Unit Tests + Race Detector** | Pure domain, config, auth, and HTTP unit tests without PostgreSQL | `go test -race` + Testify | `cd server && go test -race -count=1 -timeout 4m ./...` | Local CLI, CI (`Chi and Testify`) | `be39fbc` | Hosted CI red run `#40` (`47497353779`, commit `b1c408c`) failed because `pa4_integration_test.go` lacked `//go:build integration`; fixed in `c44d869` (green in CI `#42`, `47497642257`). Also readiness 404 before route wiring in `checks/ci-validation.md`. |
| **Go PostgreSQL 17 Integration Tests** | Full R1–R8 business rules & S1–S5 security tests against disposable PostgreSQL 17 (`clubflow_test`) | `go test -race -tags integration` + PostgreSQL 17 | `cd server && go test -race -tags integration -p 1 -count=1 -timeout 4m ./...` | Local CLI (Docker PG17), CI (`PostgreSQL integration`) | `be39fbc` (PA#4 suite in `8e44b81`) | Local red runs recorded in `b38668a` (`verify/red/pa4-*.txt`: `TestR1_CampaignPublishValidation`, `TestR6_EditRevalidationConflicts`, `TestR7_ConfirmConditionsAndFreeze`, `TestS2_MissingJWTSecretFailsStartup`); later review-driven regressions fixed in `29e62ee`, `8b0a4e6`, `b1c408c`, and Windows startup fix `c6be943`. |
| **Go Build** | Compiles `cmd/api`, `cmd/seed`, and all internal packages | `go build` | `cd server && go build ./...` | Local CLI, CI (`Chi and Testify`) | `be39fbc` | Verified on every push in CI; verbatim exit-1 failure on undefined symbol in `internal/app/router.go` captured in [checks/planted-failures.txt](checks/planted-failures.txt). |
| **Workflow & Shell Automation Checks** | GitHub Actions YAML linting and Bash syntax checks on Spec Kit scripts | `actionlint@v1.7.11` + `bash -n` | `go run github.com/rhysd/actionlint/cmd/actionlint@v1.7.11` and `for s in .specify/scripts/bash/*.sh; do bash -n "$s" \|\| exit 1; done` | Local CLI, CI (`Workflow and Spec Kit checks`) | `be39fbc` | Verified on every push in CI; verbatim exit-1 failure transcripts for both `actionlint` and `bash -n` captured in [checks/planted-failures.txt](checks/planted-failures.txt). |
| **Branch & PR Title Policy** | Enforces `<type>/<short-description>` branches and Conventional Commits PR titles | GitHub Actions script (`.github/workflows/pr.yml`) | Runs automatically on `pull_request` | CI (`Pull request policy`) | `be39fbc` | Hosted CI red runs `46251721514` (`pa3/b-contract-review`), `46417996483` (`Release PA3...`), and `47497389582` (`100x/pa4-go-backend`); green after renaming to `feat/pa4-go-backend` (`47497655736`). |

Visual evidence: [Current Actions runs](checks/ci-runs.png) · [Historical red-to-green capture](checks/ci-runs-red-green.png) · [Fresh-clone gate log](checks/gates-final.txt) · [Planted-failure transcripts](checks/planted-failures.txt) · [Member A local verification](checks/pa5-member-a.md).

---

## 3. How to Run Them (From a Fresh Copy)

- **GitHub Actions page:** <https://github.com/fazeisfaze/ClubFlow/actions>
- **Prerequisites:** Node 24+ (with npm), Go 1.26+, Java 21+ (for Nu HTML Checker in `npm run test:browser`), and Docker (for disposable PostgreSQL 17).
- **Environment variables:** Root `.env.example` lists every variable without values (`PORT`, `DATABASE_URL`, `TEST_DATABASE_URL`, `JWT_SECRET`, `UPLOAD_DIR`, `APP_TODAY`, `CORS_ORIGIN`). `server/.env.example` provides local Docker placeholder defaults. Never commit `.env`.

### Fresh-copy setup

```sh
git clone <repo-path-or-url> clubflow-fresh
cd clubflow-fresh
git checkout final

# 1. Install frontend dependencies (root and client/) and Playwright Chromium
npm ci
npm ci --prefix client
npx --no-install playwright install chromium

# 2. Start disposable PostgreSQL 17 for backend integration tests
docker run -d --rm --name clubflow-pg-gate \
  -e POSTGRES_USER=clubflow -e POSTGRES_PASSWORD=clubflow \
  -e POSTGRES_DB=clubflow_dev -p 127.0.0.1:55432:5432 postgres:17
until docker exec clubflow-pg-gate psql -U clubflow -d clubflow_dev -c "SELECT 1" >/dev/null 2>&1; do sleep 1; done
docker exec clubflow-pg-gate psql -U clubflow -d clubflow_dev -c "CREATE DATABASE clubflow_test;"
```

### Gate commands (one command per gate)

```sh
# Frontend gates (from repository root)
npm run format:check
npm run lint
PA3_FULL_REPLAY=1 npm test
npm run test:client
npm run build
npm run test:browser
node scripts/check-pa3-a-campaign.mjs
node scripts/check-public-campaign.mjs
for mode in normal slow error empty; do MOCK_MODE="$mode" node scripts/check-pa3.mjs; done

# Backend gates (from server/)
(cd server && test -z "$(gofmt -l .)")
(cd server && go vet -tags integration ./...)
(cd server && go test -race -count=1 -timeout 4m ./...)
(cd server && TEST_DATABASE_URL="postgres://clubflow:clubflow@127.0.0.1:55432/clubflow_test?sslmode=disable" go test -race -tags integration -p 1 -count=1 -timeout 4m ./...)
(cd server && go build ./...)

# Automation gates (from repository root)
go run github.com/rhysd/actionlint/cmd/actionlint@v1.7.11
for s in .specify/scripts/bash/*.sh; do bash -n "$s" || exit 1; done

# Cleanup disposable Postgres container
docker stop clubflow-pg-gate
```

*Note on `npm run test:browser`:* Both local fresh-clone runs (after `npx --no-install playwright install chromium` or with `BROWSER_EXECUTABLE`) and hosted GitHub Actions CI (`React and Tailwind` on `ubuntu-24.04`, e.g. run `#62` / `47793284416`) execute all four Playwright/Nu HTML checks and pass cleanly (recorded verbatim in `checks/gates-final.txt` and `checks/ci-runs.png`).

The public campaign browser check uses the seeded closed campaign for F1-04 and publishes a separate open campaign to check the Apply destination at all three viewports. The seeded campaign has already closed on the mock clock. Publishing an open test campaign through the existing API keeps the link check tied to an accepting campaign and preserves the dates and IDs in the seed.

*Note on UI label localization (`feat/dimensional-ui-upgrade`):* After localizing remaining English UI labels in `CampaignEditor.jsx`, `Review.jsx`, `Schedule.jsx`, and `Workspace.jsx` into Vietnamese per user request, the corresponding Playwright label locators in `scripts/browser-check.mjs`, `scripts/check-pa3.mjs`, and `scripts/check-pa3-a-campaign.mjs` were updated to match the Vietnamese labels while keeping every workflow assertion, viewport check, and Nu HTML gate intact.

---

## 4. Rules File Timeline (`AGENTS.md`)

Every commit that created or modified `AGENTS.md` (verified via `git log --follow -p -- AGENTS.md`):

| Date | Commit | Line(s) Added, Changed, or Removed | What Made Us Change It |
| --- | --- | --- | --- |
| 2026-11-09 | `980f2bb` | Created `AGENTS.md` (17 lines): constitution/brief adherence, 3-screen order (`#/campaign`, `#/applications`, `#/schedule`), local React+Tailwind build, fixture consistency, conflict recheck before confirm, no CDNs/real CVs, English docs. | Initial PA#2 team decision to codify product invariants before building the React prototype (`AI-LOG.md`, `2026-11-09 — Project rules and feature specification`). |
| 2026-11-09 | `ac148f3` | Preserved and isolated `AGENTS.md` in a dedicated rules & Spec Kit commit during history cleanup. | Team decision to split PA#2 history into scoped commits (`AI-LOG.md`, `2026-11-09 — Split project history into scoped commits`). |
| 2026-11-29 | `166eb9e` | Added PA#3 contract-first rule: keep `client/dist/`, use committed `docs/api/` endpoints, relative `/api` calls, local mock; document interface changes before updating provider/consumers; do not invent missing Member A endpoints. | Team decision + PA#3 Member B contract review to prevent mock/UI drift between Member A and Member B (`AI-LOG.md`, `2026-11-29 — PA3 contract draft and first design`). |
| 2026-11-30 | `50607ed` | Rewrote rules for integrated PA#3: React Router `HashRouter` (D01), M01 shared transport, `MOCK_MODE` (`normal/slow/error/empty`), root `npm test`/`lint`/`format:check`/`build`, scoped PRs targeting green `staging`. | PA#3 Member A integration planning & P8 audit remediation (`docs/decisions/PA3-A-integration-decisions.md`, `AI-LOG.md`, `30 November 2026 — Member A P8 audit`). |
| 2026-11-30 | `9c11715` | Appended `## Continuous Task Execution Policy` (22 lines) requiring autonomous diagnosis/verification until Definition of Done without bypassing TDD, contract-first, or evidence integrity. | Team decision during PA#3 integrated verification so long agent runs do not stop mid-milestone or skip verification (`AI-LOG.md`, `2026-11-30 — Integrated Member A and Member B flow`). |
| 2026-12-06 | `ef41df6` | Added PA#4 Go/Chi/pgx/PostgreSQL 17 stack, exact gate command parity with `HARNESS.md` & CI, and an explicit `## Never` list (no `.env`/secrets, no test weakening, no schema change outside `server/migrations/`, no `UPLOAD_DIR` inside repo, no untagged Postgres tests or unverified PA#3 `docs/api/` baseline edits, full cross-campaign conflict checks). | Directly triggered by Self-review Incidents 2, 3, and 4 below (`d529513`, `c44d869`, `29e62ee`) and PA#5 harness audit. |
| 2026-12-06 | `ab8af4d` | Added the three PA#3 browser/mock-mode walkthrough commands (`check-pa3-a-campaign.mjs`, `check-public-campaign.mjs`, `MOCK_MODE=... check-pa3.mjs`) to `## Gate Commands`. | PA#5 Round 1 independent review caught that `.github/workflows/ci.yml` ran those three browser scripts in addition to `npm run test:browser`. |
| 2026-12-07 | `7a201c7` | Appended `## PA5 harness and release` section reinforcing `HARNESS.md`/`BACKEND.md` command parity, disposable DB checks, append-only `AI-LOG.md`, and human release approval. | Member A PA#5 dossier specification and implementation (`specs/029-pa5-member-a-harness/spec.md`, `AI-LOG.md`, `2026-12-07 — Member A dossier implementation`). |

---

## 5. Self-Review: What the Harness Caught

### Incident 1 (PA#3 — Automated CI gate caught unsupported Playwright runner)
- **What the assistant produced:** In `be39fbc` (`ci: add ClubFlow checks and pull request workflow`), the initial CI workflow configured `runs-on: ubuntu-latest` (which resolved to Ubuntu 26.04) for the `React and Tailwind` job while pinning Playwright `1.57.0`.
- **Which check caught it:** Automated GitHub Actions CI run `#1` (`46247628456`, job `React and Tailwind`, failed in 15s on `npx --no-install playwright install --with-deps chromium`).
- **Fix commit:** `4883f73` (`ci: use a supported Playwright runner`, pinned `runs-on: ubuntu-24.04` and documented the failure in `checks/ci-validation.md`; green run `46247722787`).
- **Rule added / why not:** No `AGENTS.md` line was needed because `.github/workflows/ci.yml` now pins `ubuntu-24.04` with an inline comment and enforces it on every push.

### Incident 2 (PA#3 — Peer review + automated HTTP regression caught slot mutation and cross-campaign double-booking)
- **What the assistant produced:** During PA#3 integration, the mock server allowed editing interview slots already referenced by scheduled assignments, allowed double-booking an interviewer or room across two campaigns on the same calendar date/time, and allowed publishing a campaign with an invalid closing date.
- **Which check caught it:** Teammate code review on PR #10, immediately reproduced with failing automated HTTP assertions in `tests/pa3-mock.test.mjs` (each prohibited write returned HTTP `200` before the fix; recorded in `AI-LOG.md`, `2026-11-30 — Member B scheduling review corrections`).
- **Fix commit:** `d529513` (`fix(pa3): enforce slot integrity and shared calendar occupancy`, preceded by contract-first commits `bfd0fa7` and `1554d30`).
- **Rule added:** Added explicit `Never` rule in `AGENTS.md` (`ef41df6`): *"Never bypass conflict checks (applicant, interviewer, room, qualification, availability, and cross-campaign shared calendar occupancy) or mutate referenced interview slots."*

### Incident 3 (PA#4 — Automated CI caught untagged Postgres tests and PA#3 contract baseline drift)
- **What the assistant produced:** In `8e44b81`–`b1c408c`, the assistant placed PostgreSQL-dependent integration tests (`TestR1`–`TestR8`, `TestS1`–`TestS5`) in `server/internal/app/pa4_integration_test.go` without the `//go:build integration` build tag, and altered `docs/api/` examples for PA#4 replay in a way that broke the existing PA#3 `PA3_FULL_REPLAY=1 npm test` contract suite.
- **Which check caught it:** Automated GitHub Actions CI run `#40` (`47497353779`) and `#41` (`47497389557`) on commit `b1c408c` — both `React and Tailwind` (`npm test`) and `Chi and Testify` (`go test -race -count=1 ./...` without Postgres) failed red.
- **Fix commit:** `c44d869` (`fix(ci): tag PA4 Postgres integration tests and preserve PA3 docs/api baseline`), turning CI green in runs `#42` (`47497642257`) and `#43` (`47497655701`).
- **Rule added:** Added explicit `Never` rule in `AGENTS.md` (`ef41df6`): *"Never place PostgreSQL-dependent Go tests outside `//go:build integration` or alter committed PA3 `docs/api/` replay baselines without re-running `PA3_FULL_REPLAY=1 npm test` and `go test -race -count=1 ./...`."*

### Incident 4 (PA#4 — Independent review + integration test caught relative `UPLOAD_DIR` and unlocked schedule confirmation)
- **What the assistant produced:** In `8e44b81`, the Go backend accepted a relative `UPLOAD_DIR` path that could write uploaded CVs inside the repository tree, omitted `server/.dockerignore`, and ran `ConfirmSchedule` without a PostgreSQL transaction/advisory lock against concurrent edits.
- **Which check caught it:** Independent `100x` review Round 1 + new Go integration assertions added in `server/internal/app/pa4_integration_test.go`.
- **Fix commit:** `29e62ee` (`fix(pa4): resolve Round 1 grind findings (UPLOAD_DIR, .dockerignore, tx/advisory lock, 404/405 envelope, date validation)`).
- **Rule added:** Added explicit `Never` rules in `AGENTS.md` (`ef41df6`): *"Never store uploaded CVs inside the repository tree (`UPLOAD_DIR` must resolve outside the source tree)"* and transactional/advisory-lock conflict recheck invariant under `## Domain Invariants`.

### Incident 5 (PA#3 — Independent review + HTTP regression caught stale Executive schedule confirmation and result publication)
- **What the assistant produced:** A stale Executive view could confirm a timetable edited by another Executive or publish a decision already replaced concurrently.
- **Which check caught it:** Independent review and mock HTTP regressions committed at `f3dbb3e` (`AI-LOG.md`, `2026-11-29 — Continue the local 100x review`).
- **Fix commit:** `d91d9e0` (required reviewed schedule revision and expected decision, returned current values on conflict, and extended scripted checks).
- **Rule added / why not:** Covered by existing domain invariants and revision/expected-decision assertions in the contract replay suite.

### Incident 6 (PA#2 — Automated accessibility assertions caught non-link navigation and unlabeled review controls)
- **What the assistant produced:** The initial PA#2 prototype navigation used buttons instead of links and the review list lacked visible search/filter labels.
- **Which check caught it:** Automated accessibility checks during PA#2 review (`AI-LOG.md`, `2026-11-09 — Accessibility and submission evidence fixes`).
- **Fix commit:** `6d089fa` (added accessibility assertions and fixed markup and styles).
- **Rule added / why not:** Reinforced existing native labeled-form and navigation rules in `AGENTS.md`.

---

## 6. Human Gates

The following actions in ClubFlow cannot be undone with one command or require human judgment, and were intentionally kept under human control:

| Irreversible / Human-Gated Action | Who Ran / Owns It | Where It Is Recorded |
| --- | --- | --- |
| **Merging PRs and pushing to `main` / `staging`** | `NDThan_Foreigner` (PR #6–#11 merges, e.g. `3ead6d6`, `1ab5bd5`) & `fazeisfaze` (PR #1–#5 merges, e.g. `56a6e0d`; PR #13–#17 merges including `4e7d60c`, `74aa1b5`, `875baae`, `a86f8b4`, `ef7a1b0`) | Git merge commits (`56a6e0d`, `3ead6d6`, `1ab5bd5`, `4e7d60c`, `ef7a1b0`), `.github/workflows/pr.yml` (branch/title policy), GitHub repository branch protection on `main`, `docs/decisions/PA3-A-integration-decisions.md`, and `AGENTS.md` `## Never` ("Never push directly to `main`... without explicit human sign-off"). |
| **Resetting or migrating a shared database** | Human operator only (`fazeisfaze` / `NDThan_Foreigner`); no shared production database was reset or migrated during development (all local and CI verification used disposable Docker/Actions `postgres:17` containers) | `AGENTS.md` `## Never` ("Never change the database schema outside `server/migrations/`" and "Never reset/migrate a shared database without explicit human sign-off"); `server/migrations/001_init.sql` (authored by `fazeisfaze` in `8e44b81`). |
| **Confirming an interview schedule (becomes read-only) & publishing applicant results** | Executive human role in ClubFlow (never auto-confirmed on generation; explicit confirmation & publication endpoints) | Server-enforced in `server/internal/service/schedule_service.go` (`ConfirmSchedule`) and `interview_result_service.go` (`PublishResult`), proven by `TestR7_ConfirmConditionsAndFreeze` and `TestR8_AssessmentsResultsAndNotifications`. |
| **Real student CV / PII & secret hygiene** | Both teammates (`fazeisfaze`, `NDThan_Foreigner`) | `AGENTS.md` `## Never` ("Never commit `.env` or any live secret/credential" and "Never put a real student's CV or personal data in a prompt, fixture, or seed data"). Verified by `git log --all -- "**/.env"` (0 commits) and `git grep` secret scan (0 matches); root `.env.example` (`8b6ba12`) lists all variables without values, and `server/.env.example` holds only local placeholder strings. |
| **Work intentionally not delegated to the assistant** | `fazeisfaze` & `NDThan_Foreigner` — final PR merge/approval decisions, tagging `final`, zipping the submission, and calibrating honest self-assessment marks (`SELF_ASSESSMENT_REPORT.md`) because the assistant cannot hold academic accountability or merge authority | Recorded in `AI-LOG.md` under `PA#5` (`2026-12-06 — Human-only governance & release decisions`, `Tool: none`), `PA#3` (`Rejected` lines refusing assistant claims of lecturer scores), and `checks/pa5-member-a.md`. |

---

## 7. What We Would Change

On our next project, we would set up the full GitHub Actions CI workflow (`.github/workflows/ci.yml`) on **Day 1 of the first milestone**, before writing any feature code. That workflow would include strict formatting (`prettier --check`, `gofmt`), linting (`eslint`, `go vet`), and explicit `//go:build integration` test separation. In ClubFlow, CI arrived in `be39fbc` at the start of PA#3, three weeks after PA#2. Because of that delay, early formatting and unused-import defects were caught manually, and Prettier had to be scoped to tooling files to avoid reformatting the PA#2 prototype. Running every gate from commit 1 would guard every milestone uniformly and catch cross-milestone regressions (such as `b1c408c` breaking PA#3 contract replay during PA#4) on the very first push.
