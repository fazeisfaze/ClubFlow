# ClubFlow PA5 Harness and AI Dossier

**Status** Member A draft, 7 December 2026. Historical run links are verified where stated. Actions screenshots and the PA2/PA3 archive comparison are available. The PA4 archive and fresh `final` checkout remain pending.

## 1. Team

| Member | Student ID | Contribution |
| --- | --- | --- |
| Nguyen Diep Than (A) | 24127120 | Campaign and application workflow, role-aware routing and sign-in, CV handling, screening and review. Leads the PA5 rules timeline, incident dossier, human gates, log review and self-assessment. |
| Huynh Thanh Phuc (B) | 24121705 | API transport, public campaign, interviewer setup, scheduling, interviews and results. Leads the CI, clean-checkout and release evidence handoff. |

[Frontend contributions](FRONTEND.md) · Team ownership follows §3 of the supplied `ClubFlow_FINAL_MASTER_PLAN.md`.

## 2. The gates

The [CI workflow](.github/workflows/ci.yml) runs on every push and on pull requests to `main` or `staging`. The [PR metadata workflow](.github/workflows/pr.yml) supplies an additional review check. The table covers the build and test workflow commands used for reproduction. Where there is no verified red example for a particular command, the gap is explicit.

| Gate and tool | Command | Directory and execution | Introduction | Observed red evidence |
| --- | --- | --- | --- | --- |
| Format, Prettier | `npm run format:check` | Root, frontend job | `be39fbc` | Local check flagged nine files in the [PA3 baseline](checks/pa3-a-baseline.md#verification-on-this-checkout). |
| Lint, ESLint | `npm run lint` | Root, frontend job | `be39fbc` | Unused import in the review screen, recorded in [CI foundation validation](checks/ci-validation.md). |
| Domain and contract tests, Node test runner | `PA3_FULL_REPLAY=1 npm test` | Root, frontend job | `be39fbc`; replay env in `2089d13` | Stale schedule confirmation/result publication, reproduced at `f3dbb3e` and corrected at `d91d9e0`. |
| Client tests, Vitest | `npm run test:client` | Root, frontend job | `2089d13` | Duplicate React instances produced an invalid-hook error during implementation. The [PA3 log](AI-LOG.md#2026-11-30--integrated-member-a-and-member-b-flow) records the failure. A red commit/run for the standalone command is pending. |
| Build, Vite | `npm run build` | Root, frontend job | `be39fbc` | Red example pending. |
| Route/accessibility proof, Playwright and Nu | `npm run test:browser` | Root, frontend job | `be39fbc` | Initial hosted job failed during browser setup. A red browser assertion in that run is unverified. |
| Campaign and role flow, Playwright | `node scripts/check-pa3-a-campaign.mjs` | Root, frontend job | `2089d13` | The PA3 log records a timeout on the unknown route before the dedicated not-found route. A hosted red link is pending. |
| Public campaign, Playwright | `node scripts/check-public-campaign.mjs` | Root, frontend job | `2089d13` | Red example pending. |
| Mock modes, Playwright | `for mode in normal slow error empty; do MOCK_MODE="$mode" node scripts/check-pa3.mjs; done` | Root, frontend job | `2089d13` | Red example for the four-mode loop pending. |
| Go formatting, gofmt | `test -z "$(gofmt -l .)"` | `server/`, backend job; equivalent to workflow's formatted file listing and explicit exit | `be39fbc` | Red example pending. |
| Go analysis, vet | `go vet -tags integration ./...` | `server/`, backend job | `be39fbc` | Red example pending. |
| Go unit tests and race detector | `go test -race -count=1 -timeout 4m ./...` | `server/`, backend job | `be39fbc` | Readiness returned 404 before route wiring, recorded in [local CI validation](checks/ci-validation.md). |
| PostgreSQL HTTP tests and race detector | `go test -race -tags integration -p 1 -count=1 -timeout 4m ./...` | `server/`, PostgreSQL job | `be39fbc` | Local race build exhausted temp space, recorded in [local CI validation](checks/ci-validation.md). A red integration assertion is pending. |
| Go compile | `go build ./...` | `server/`, backend job | `be39fbc` | Red example pending. |
| Workflow validation, actionlint | `go run github.com/rhysd/actionlint/cmd/actionlint@v1.7.11` | Root, automation job | `be39fbc` | Red example pending. |
| Spec Kit shell syntax, Bash | `for script in .specify/scripts/bash/*.sh; do bash -n "$script" \|\| exit 1; done` | Root, automation job | `be39fbc` | Red example pending. |

The first push of the CI workflow at `be39fbc` failed during Playwright setup. Commit `4883f73` selected Ubuntu 24.04 for the frontend job, and its push workflow passed. The subsequent integrated PA3 merge at `1ab5bd5` also passed. The visible run sequence supports the runner correction. The current Actions capture covers PA3 through PA5 and a second capture shows the historical correction. [Current runs](checks/ci-runs.png) [Failed run](https://github.com/fazeisfaze/ClubFlow/actions/runs/46247628456) · [Green run](https://github.com/fazeisfaze/ClubFlow/actions/runs/46247722787) · [Integrated PA3 run](https://github.com/fazeisfaze/ClubFlow/actions/runs/46417647596)

## 3. How to run them

After the team verifies and approves `final`, clone into a fresh directory and check out that tag. Record the SHA with `git rev-parse HEAD` and confirm a clean checkout with `git status --short`. Use the tool versions in the [workflow](.github/workflows/ci.yml), Node 24, Java 21, and the Go version in [server/go.mod](server/go.mod).

From the root, run `npm ci`, `npm ci --prefix client`, and `npx --no-install playwright install --with-deps chromium` on Linux. Run each root command in the gates table with Bash syntax and its listed environment. Use a disposable PostgreSQL 17 database and set `TEST_DATABASE_URL` for the tagged tests using the [backend setup](BACKEND.md) and [environment template](server/.env.example). Keep local credentials outside Git. Run the Go commands from `server/`; the race detector needs a compatible C compiler. The documented Actions jobs provide the original formatter and browser setup steps.

Capture every gate command's terminal output in `checks/gates-final.txt` against the verified revision. Include exit status and any failed gate's cause. The Actions screenshot is available. The final-checkout transcript remains pending. Local results from the current working copy are recorded separately. [Actions](https://github.com/fazeisfaze/ClubFlow/actions) · [Member A development checks](checks/pa5-member-a.md)

## 4. Rules-file timeline

| Date and revision | Lines added, edited or removed | Reason and provenance |
| --- | --- | --- |
| 2026-11-09 · `980f2bb` | Original rules for route order, local assets, fixture consistency, scheduling and evidence. | Prototype rules in the pre-split history. See the historical [history-split entry](AI-LOG.md#2026-11-09--split-project-history-into-scoped-commits). |
| 2026-11-09 · `ac148f3` | Reintroduced the same rules in the scoped rules and Spec Kit commit. | The same entry records the split. Treat this as one original rules introduction for scoring. |
| 2026-11-29 · `166eb9e` | Added `client/dist/`, relative `/api`, mock-backed data and contract-before-consumer rules. | PA3 specification and contract review identified missing Member A endpoints, then documented the integration boundary. [PA3 contract draft log](AI-LOG.md#2026-11-29--pa3-contract-draft-and-first-design) |
| 2026-11-30 · `50607ed` | Replaced prototype-only coverage with C1–C11, HashRouter, shared authentication, role-scoped data and submissions, root checks, and peer-reviewed staging. The affected routing line names the compatibility aliases and direct-route tests. The contract line requires committed interfaces before providers and consumers. | D01 and D05 and the P2 rules record identify the routing and contract triggers. [Decision record](docs/decisions/PA3-A-integration-decisions.md) · [P2 log](AI-LOG.md#30-november-2026--member-a-p2-governance) |
| 2026-11-30 · `9c11715` | Added the Continuous Task Execution Policy. | The commit adds explicit checkpoint, validation and evidence controls for continued milestone work. The historical diff is the source for this change. |
| 2026-12-07 · working draft | Added PA5 command parity, secret and evidence protection, and release review rules. The earlier local 100x skill pointer remains in the draft. | PA5 dossier requirements and the local implementation request. Commit and peer review remain pending. [PA5 log](AI-LOG.md#pa5) |

## 5. Self-review

| Milestone | Assistant output and detector | Correction | Rule decision |
| --- | --- | --- | --- |
| PA2 | Prototype navigation used buttons and the review list lacked visible search/filter labels. The accessibility-review automated checks failed before correction. | `6d089fa` adds the accessibility assertions and corrects markup and styles. The repository log records the before/after outcome, with both parts in the same correction commit. [PA2 log](AI-LOG.md#2026-11-09--accessibility-and-submission-evidence-fixes) | Retain the existing navigation and verification rules. The focused assertions preserve the corrected behavior. |
| PA3 | A stale Executive view could confirm an edited timetable or publish a decision replaced by another Executive. Independent review found the issue and the mock HTTP regressions at `f3dbb3e` reproduced it. | `d91d9e0` requires the reviewed schedule/decision, returns the changed values on failure and extends the scripted checks. [PA3 log](AI-LOG.md#2026-11-29--continue-the-local-100x-review) | Keep the existing state and workflow checks; use revision and expected-decision assertions to cover the stale view. |
| PA3 | A referenced slot could change and calendar occupancy could allow cross-campaign double booking. A PR review flagged the cases and the scoped HTTP regressions recorded prohibited writes returning 200. | `d529513` rejects those writes and adds regression assertions. [PA3 log](AI-LOG.md#2026-11-30--member-b-scheduling-review-corrections) | Keep the existing conflict rules; the reviewed contract and provider tests record the missing scope. |

## 6. Human gates

| Action | Approval authority | Recorded action or current evidence |
| --- | --- | --- |
| Destructive reset or migration | Database owner and teammate reviewer | The [backend setup](BACKEND.md) documents checks against a disposable database. Approval and operator evidence for any destructive reset or shared migration remain pending. |
| Contract or significant schema change | Interface owner and other member | The requester approved the D01–D05 direction. The decision record still calls for documented peer review where required. [Decision record](docs/decisions/PA3-A-integration-decisions.md) |
| Protected-branch merge | Maintainer after requisite checks and peer review | Git history records PA3 merge `1ab5bd5`. Repository protection settings and a named peer approval for this PA5 change are pending verification. |
| Confirm a live schedule or publish a live result | Authorized Executive | Project rules require the human gate. Dossier evidence concerns fixture walkthroughs. |
| Use a real student's CV | Authorized data owner under course/project rules | The repository's assistant inputs, fixtures, and submissions use fictional CVs. Real CVs stay out of those surfaces. [Project rules](AGENTS.md) |
| Release tag, archive and submission | Team approval, with one designated team submitter | The requester waived Member B review for work on the remaining tasks. PA5 release approval and a verified integrated revision remain pending. |
| Work the team cannot explain | Both members for shared changes | The PA3 team retained the decision to proceed past P8 while interface review and verification were pending. The implementation deferral and its reason appear under Rejected in the [P8 audit entry](AI-LOG.md#30-november-2026--member-a-p8-audit). |

The environment template uses local placeholders. The limited filename-history audit and its limits are recorded with the local checks. [Environment template](server/.env.example) · [Audit](checks/pa5-member-a.md)

## 7. What we would change

We would set up the formatter, linter and unit-test workflow when the first prototype branch opens. Each failure would be linked to its fix at the time of review, with the affected rule recorded in the same milestone. That would give both members a reliable record for the dossier and make gaps visible while there is still time to investigate them.
