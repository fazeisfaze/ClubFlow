# AI-LOG.md — CSC13008 ClubFlow

## 2026-11-09 — Update the self-assessment report
Tool: Codex assistant.
Prompt (English translation): “Update the self-assessment report.”
Kept: The independent 94/100 assessment of implementation `ce54332`, the two team identities and the recorded test/browser/HTML evidence.
Changed: Read the report and its official PDF template under this new request, replaced five unscored draft rows with the rubric's seven weighted criteria, linked evidence for every claim, documented remaining prompt/log/history limitations, and synchronized the submission checklist with `24121705-24127120_94.zip`.
Rejected: Retaining the obsolete assertion that rubric weights were unavailable, inventing original prompts or manual team checks, and claiming that a final ZIP already exists. Earlier independent assessments were completed without reading the report; this entry records the later explicit request to edit it.
Checks: Verified the seven maxima sum to 100, claims sum to 94 and linked local evidence exists. Reused the recorded 25-test/build, 33-browser-check and local Nu results; no application code changed and no new browser/test/build run is claimed for this documentation update.
By hand: The report is assistant-assisted self-assessment, not an official awarded mark. No manual team review, ZIP verification, commit or push is claimed for this update.

## 2026-11-09 — Commit the fixes in scoped groups
Tool: Codex assistant.
Prompt (English translation): “Split the changes into separate commits and commit them.”
Kept: The verified implementation, all current and historical evidence, and the rubric PDF.
Changed: Grouped the work into campaign/scheduling validation and connected forms; responsive styles, shell and obsolete-test cleanup; historical rubric audits; current prototype documentation/screenshots/checks; and the compiled production build. This is a retrospective split of the completed changes, not a claim that they were originally developed in that sequence.
Checks: Reran `npm.cmd test`: 25 passed, 0 failed. Checked source/document whitespace and the staged file lists; captured HTML retains the browser's whitespace-only lines verbatim and is excluded from that whitespace check. The preceding fix entry records the completed production build, browser and local Nu validation; those checks were not rerun merely to organize commits.
By hand: No manual team check is claimed. Used the existing Git author configuration. Commits are local; no push was requested or performed. The self-assessment report and its template were not read or modified.

## 2026-11-09 — Fix main-flow, responsive and design defects
Tool: Codex assistant.
Prompt (English translation): “Fix the issues in Three screens and main flow, Responsive and Design.”
Kept: Three routes/order, initial campaign dates, application identities/statuses, the five initial schedule rows and 2/2/1 totals, local React/Tailwind assets, and the rubric PDF.
Changed: Unified generation/edit/confirmation validation; persisted selected and draft settings; invalidated stale drafts; enforced a shared duration; added applicant/interviewer/room availability and stable position IDs; migrated old browser state; validated all campaign position fields and receiving dates. Increased body/control/status text to 16 px and touch targets to 44 px, improved dark warning contrast, made dialogs scroll within phone height, and refreshed documentation/screenshots.
Caught by checks: The initial browser colour scan found low-contrast required-field markers and the Unassigned total in dark mode; those colours were corrected before the final run. Visual inspection also caught damaged Vietnamese strings introduced by a PowerShell-to-Python encoding conversion; UTF-8 text was restored before the final snapshots and HTML validation.
Rejected: Trusting cached Proposed/conflict labels, permitting per-interview duration changes, claiming applicant availability without data, or reusing old screenshots/validation claims for the new implementation. Removed a static test that checked the obsolete tiny-font CSS override; actual rendered font/target sizes are measured in the browser evidence.
Checks: `npm.cmd test` passed 25 tests and `npm.cmd run build` passed. Chrome checked 18 light/dark viewport combinations plus workflow regressions; measured text was at least 16 px and independent targets at least 44×44 px, with no page overflow. Local Nu HTML Checker returned zero errors/warnings on 11 rendered states. Raw results are in `checks/rubric-fixes/`; no HTML was uploaded.
By hand: No manual team verification or final score is claimed. The self-assessment report and its template were not read or modified. No commit or push was performed for this fix pass.

## 2026-11-09 — Post-merge rubric reassessment
Tool: Codex assistant.
Asked for: Compare the merged codebase with the rubric without reading the self-assessment report.
Kept: The seven rubric weights and the explicit ClubFlow permission for React. Estimated 82/100 for source snapshot `450339d`; see `checks/rubric-audit-current.md`.
Changed: Reassessed visible labels, native navigation, improved contrast, translated prompt evidence and scoped history. Ran 17 tests and the production build, measured 18 light/dark screen-width combinations, captured 18 screenshots, and validated six rendered HTML snapshots locally with Nu HTML Checker 26.11.9: zero errors, four section-heading warnings. No HTML was uploaded to an external validator.
Rejected: Reusing the pre-merge 68/100 estimate for the updated interface or treating the passing static/unit tests as proof that all scheduling constraints hold. Browser checks still reproduced the five campaign/scheduling validation defects documented in the current audit.
By hand: No manual team verification is claimed. Neither the self-assessment report nor its PDF template was read. The score is provisional and excludes honesty, late-submission and packaging adjustments.

## 2026-11-09 — Merge the updated remote version and preserve the rubric
Tool: Codex assistant.
Asked for: Merge the new files over the old local version while keeping the rubric PDF.
Kept: The source and documentation from `origin/main` at `99b6c8e`, both Git histories, and the original `PA2-rubric-responsive-prototype.pdf` bytes.
Changed: Merged the independent histories with the incoming tracked file versions, rebuilt `dist/`, and added the rubric PDF to version control. Created `backup/before-new-files-20261109` at the previous local HEAD before merging.
Rejected: Dropping the rubric, deleting existing untracked audit evidence, or claiming that the earlier rubric assessment describes the updated interface.
Checks: `npm.cmd test` passed all 17 tests; `npm.cmd run build` passed with Vite 7.3.7. The rubric SHA-256 remained `D6002EAAA4D1D50F187E7D37A21349EDE7D04F20BB18BB8447083E50C7486BFC`. No fresh browser or W3C validation was performed for this merge.
By hand: No manual team verification is claimed. The earlier rubric audit applies to the pre-merge snapshot and has not been rescored.

This log records assistant contributions during this prototype session. The team owns the
implementation and should review every entry and be prepared to explain the resulting code.

## 2026-11-09 — University UI Kit-inspired theme
Tool: OpenCode, GPT-6 Luna.
Prompt (English translation): “Switch to the existing Figma theme: University UI Kit by Magika.” Reference: [Figma Community file 1193461935826510859](https://www.figma.com/community/file/1193461935826510859/university-ui-kit-by-magika).
Kept: Existing routes, fixtures, business rules, local-only asset policy, and React/Tailwind setup.
Changed: Added a local academic navy/blue palette with restrained gold accents and restyled the shared shell, campaign, review, and schedule presentations.
Reference limitation: The public Figma page exposed its title but not inspectable palette/component details; this is an informed interpretation, not a verified exact reproduction.
Checks at the time: the existing `npm test` suite passed (8/8) and `npm run build` passed. Follow-up accessibility fixes expanded the suite to 12 passing tests. Headless Firefox screenshot attempts timed out, so viewport/browser/W3C checks and refreshed screenshots remain incomplete; see `checks/university-theme-validation.md`.
By hand: Team members should compare the result against the actual Figma file and complete the three-width browser, screenshot, and HTML validation checks before submission.

## 2026-11-09 — Accessibility and submission evidence fixes
Tool: OpenCode, GPT-6 Luna.
Prompt (English translation): “Fix the issues shown in the evaluation screenshot.”
Changed: Replaced screen-changing buttons with hash-route links in `src/components/CampaignPage.jsx`, `src/components/ApplicationsPage.jsx`, and `src/components/SchedulePage.jsx`; added visible search/filter labels; darkened `slate-400` and increased tiny 9–11px text utility sizes in `assets/css/styles.css`; documented translated prompt inputs in `brief.md` and cross-linked implementation evidence here.
Tests-first evidence: Added `tests/accessibility-review.test.mjs`; observed all four new checks fail before the fixes, then pass after implementation. Checks cover anchor navigation, visible filter labels, 4.5:1 slate text contrast against white and the page surface, and the minimum small-text sizes.
Checks: Final `npm test` and `npm run build` results are recorded after implementation; viewport and W3C checks remain unverified in this environment. See `checks/accessibility-review.md`.
Implementation commit: `6d089fa` (`feat: apply academic theme and improve accessibility`). Documentation and specification evidence are recorded separately after this code commit.

## 2026-11-09 — Split project history into scoped commits
Prompt: “Split the commit into multiple parts instead of one large chunk.”
Changed: Replaced the published 9,105-line root commit `980f2bb` with the scoped history below, replayed the later team-ID documentation change as `328cdf2`, and updated `origin/main` using `--force-with-lease` after confirming its expected old SHA. The original history remains available locally at `backup/main-before-split-20261109`.

| Commit | Scope |
|---|---|
| `a048242` | React/Vite project scaffold |
| `ac148f3` | Project rules and Spec Kit workflow |
| `c99eeef` | Product brief and submission scope |
| `3bc14a0` | Executive recruitment feature specification |
| `3ca0beb` | Campaign setup and shared shell |
| `2f11bb5` | Application review screen |
| `7c2baa4` | Interview scheduling workflow |
| `bd39ab5` | Recruitment and scheduling rule tests |
| `74beb69` | Validation records, screenshots, and production build |
| `328cdf2` | Replay of the second team member ID update |
| `6d089fa` | University theme and accessibility fixes |

Check: The rewritten `main` tree matched the pre-rewrite `main` tree exactly before the latest theme/accessibility commit was created. `npm test` passed (12/12) and `npm run build` passed after the rewrite. The backup branch is retained for rollback; coordinate this rewritten history with collaborators.

## 2026-11-09 — Add dark theme
Tool: OpenCode, GPT-6 Luna.
Prompt: “Add a dark theme to the website.”
Changed: Added a header light/dark toggle, persisted preference with a light-mode fallback, startup theme-color synchronization, and dark palette/surface/status styles in `src/theme.js`, `src/App.jsx`, `src/components/Shell.jsx`, `assets/css/styles.css`, and `index.html`. Documented the preference in `PROTOTYPE.md`.
Tests-first evidence: `tests/theme.test.mjs` first failed because `src/theme.js` did not exist; after implementation, five theme checks passed for defaults, persistence/failure handling, toggling, accessible control wiring, dark surfaces, and text contrast.
Validation: Full test/build results and the browser-preview limitation are recorded in `checks/dark-theme.md`.

## 2026-11-09 — Project rules and feature specification
Tool: OpenCode, GPT-6 Luna.
Asked for: Derive the project constitution and three-screen feature specification from `REQUIREMENT.md` and the ClubFlow final project brief.
Kept: The brief-derived scope, user journeys, acceptance scenarios, Fix these constraints, and quality checklist.
Changed: The original static-first plan was later replaced with React and Tailwind after the team's direction.
Rejected: Initially treating the rubric as missing after the team clarified that the final-project PDF was the rubric source.
By hand: Team members must verify the requirements against their course materials and accept or amend the specification.

## 2026-11-09 — Plan and task breakdown
Tool: OpenCode, GPT-6 Luna.
Asked for: Plan the prototype and generate executable tasks grouped by user story.
Kept: The single-campaign scope, three-screen flow, data invariants, and independent review/scheduling behavior.
Changed: The plan and task paths were revised from static HTML to React/Vite/Tailwind after the team asked to use React and Tailwind where feasible. Team context was updated to two members.
Rejected: The first parallel-work example with three contributors; it did not match the two-person team.
By hand: Huynh Thanh Phuc supplied MSSV 24121705. The team initially left Nguyen Diep Than's MSSV blank and later supplied 24127120.

## 2026-11-09 — React prototype implementation and checks
Tool: OpenCode, GPT-6 Luna.
Asked for: Implement the three screens, keep the sample flow consistent, test it against the brief, and commit completed work incrementally.
Kept: React/Vite build, local Tailwind output, reusable page shell, domain helpers, fixture data, and browser workflows.
Changed: Used local bundled assets rather than remote fonts/CDNs; replaced false initial schedule counts with two conflict rows for both sides of the real applicant overlap; made confirmed records read-only and added a closable review detail panel.
Rejected: Static HTML as the final approach after the team requested React; rejected an early edit that still created an actual resource overlap, keeping confirmation blocked until the assignment was moved to a valid slot.
By hand: The team should inspect and explain the components, interactions, sample data, tests, screenshots, and all claims in the self-assessment before submission.

The assistant ran `npm test`, `npm run build`, browser checks at 360/768/1280 px, the schedule confirmation workflow, and W3C validation. Results are recorded in `checks/`; this statement does not replace the team's own review.

## PA#3

### 2026-11-29 — Member B specifications

- Tool: OpenCode. Request: convert Member B's assignment, the final project brief and the PA3 rubric into specifications for B.
- Changed: added `specs/PA3-member-B.md` and 13 module packages with draft specifications, plans, tasks and acceptance checklists.
- Rejected: treating the twelve business modules as the whole assignment would omit M01; the index includes it as shared infrastructure.
- Checked: verified the presence of 52 module documents and resolved their relative Markdown links and the index links. Documentation only; no mock, frontend, browser or compliance test was run. Peer review pending.

### 2026-11-29 — Specify format for Member B

- Tool: OpenCode. Request: rewrite the Member B specifications in the repository's Specify format.
- Changed: revised the 13 module `spec.md` files using `.specify/templates/spec-template.md`; added prioritized stories, independent tests, numbered requirements and measurable outcomes.
- Rejected: the earlier abbreviated format omitted the template's explicit requirements and success criteria. A conversion check also caught a notification scenario with no explicit action; it was rewritten with a concrete trigger.
- Checked: all 13 files passed structural and relative-link checks. These are documentation checks, not feature test results.

### 2026-11-29 — PA3 contract draft and first design

- Tool: OpenCode, Specify repository artifacts, 100x and Superdesign CLI. Request: implement the 13 Member B specs, use Superdesign for UI, and open a separate PR to `main` per spec.
- Changed: proposed the shared B contract on draft PR #3 (`c759a49`); captured the initial C1 design in Superdesign and recorded its draft ID locally.
- Rejected: Superdesign rejected the automatic generation because the team account was out of credits. A hand-authored C1 draft was imported and fetched back; it has not been visually approved.
- Checked: 22 fenced HTTP request/response pairs and the JSON request bodies; `git diff --cached --check`; no runtime replay or frontend checks yet. Contract approval, module implementation and peer merges remain pending.

### 2026-11-29 — Owner approval and separate M01 PR

- Tool: OpenCode and GitHub CLI. Request: approve the first contract/design drafts and keep one PR per module.
- Changed: marked C1 approved by the owner, opened contract review as PR #4, and opened M01-only draft PR #5 (`2f1fbd8`) with its Specify documents.
- Rejected: PR #3 used a branch and title rejected by the repository's governance workflow. Replaced it with PR #4 using the same contract commit and compliant naming.
- Checked: inspected the actual failure in the PR #3 Actions log and ran `git diff --cached --check` for M01. Member A review and runtime implementation pending.

### 2026-11-29 — M01 shared API transport

- Tool: OpenCode and 100x. Request: continue the implementation using B's contract, avoid approval-only draft PRs, and keep the 100x checks.
- Changed: shared transport in `client/src/lib/api/request.mjs`, exercised by `tests/api-transport.test.mjs`; added six sampled checks with isolated seeded failure logs. PR #5 is ready, with RED `2dc4fcc` and implementation `a238b52`.
- Rejected: the first property-log format used `FAIL:` rather than a standalone `FAIL` line and 100x marked the evidence unproven. Corrected the marker to match the verifier, retained the original failing test output, and reran all six checks.
- Checked: seven tests failed before implementation; 32 tests passed afterward. Lint, configured format check, and the existing Vite build passed. PA3 browser and mock integration were not run.

### 2026-11-29 — Local PA3 Member B workflow

- Tool: OpenCode, 100x, Specify and Playwright. Request: continue the 13-spec run and keep additional changes local.
- Changed: moved the React build to `client/dist/` (`85f2ab6`), wired C4 and C8–C11 to the mock, and added a role-scoped demo sign-in seam. The browser walkthrough initially failed because protected entry did not exist (`13f68a2`); the connected UI is in `9c6a7d6`.
- Rejected: the first PA3 schedule table placed status and row actions offscreen on phones. Combined the table columns so the confirmed view shows the application, time, room and state at 360 px. Earlier Superdesign import for C4 failed with HTTP 502; local drafts informed C4, C10 and C11.
- Checked: 35 tests, 22 HTTP example pairs, actual mock `normal`, `slow`, `empty` and `error` with recovery in the same browser session, and separate generation with an inverted-window error. The final built walkthrough repaired A02/A04, confirmed and exported, assessed A01/A02, published only A01 and tested another Applicant's access. Six primary PA3 views at 360/768/1280 and the nine legacy route/width combinations passed the browser checks; Nu reported no errors for the captured HTML. See `checks/pa3-member-b.md`.
- Pending: Member A's submission/dashboard, campaign/screening write locks and shared auth/router integration. No additional branch was pushed, and no new PR was opened for this local pass.

### 2026-11-29 — PA3 100x visual review

- Tool: 100x, an independent Astra visual reviewer and Chromium. Three passes compared 360/768/1280 px captures and reran the local workflow.
- Changed: prioritized existing conflicts over regeneration (`09dc022`), focused the edit form and explained the confirmed state (`dc00b6e`), and widened the phone conflict text (`e303254`).
- Rejected: the initial 100x screenshot run used an unsupported Playwright `fill` argument and exposed a legacy 320 px minimum at the 280 px viewport. Corrected the screenshot step format and removed the fixed minimum width.
- Checked: the missing conflict shortcut, missing editor focus and four-line conflict text each failed before their fixes. The built walkthrough and rendered HTML passed after the fixes.

### 2026-11-29 — Continue the local 100x review

- **Tool:** OpenCode, 100x independent review and Playwright.
- **Request:** Continue the existing local-only Member B run.
- **Changed:** Review found that a second Executive could alter an otherwise confirmable timetable or replace PASS with FAIL before publication. The scoped mock regression reproduced both cases. Documented the preconditions at `5dbd70e`, captured the regressions at `f3dbb3e`, and fixed and rechecked them in `d91d9e0`.
- **Kept:** Only A01 is published in the acceptance run. The same fix verifies offset club slots, explains missing rooms and updates the assessed badge after submission.
- **Rejected:** Treating a successful single-session walkthrough as sufficient evidence for confirmation or publication. The normal browser script now checks both stale-view refusals and replaces the displayed values before retry.

### 2026-11-29 — Stop round two and open a pull request

- **Tool:** OpenCode, Git and GitHub CLI.
- **Request:** Stop the second independent review, then commit and open a pull request for the current Member B branch.
- **Changed:** Stopped the second reviewer before a verdict and recorded the review limit in `FRONTEND.md`. The first review's fixes and verification remain in the branch.

### 30 November 2026 — Member A baseline documentation

- **Tool:** Codex, Git, GitHub CLI, npm and pdftotext.
- **Request:** Read the Member A prompt pack and prepare the appropriate Markdown.
- **Changed:** Added the [baseline audit](checks/pa3-a-baseline.md), [decision register](docs/decisions/PA3-A-integration-decisions.md) and a translated request entry in brief.md.
- **Rejected:** No decision was approved during this task.
- **Checks:** Verified remote staging and CI, 36 passing tests, passing lint and a successful temporary production build. Format check flagged nine files. Browser and HTML evidence is historical.

### 30 November 2026 — Member A P2 governance

- **Tool** — Codex, Spec Kit template resolver and Git.
- **Request** — Continue the Member A prompt pack after the conversation approval of D01–D05.
- **Changed** — Drafted constitution 1.2.0, updated AGENTS.md and recorded the request and review gate. [Decision register](docs/decisions/PA3-A-integration-decisions.md)
- **Rejected** — The first PowerShell substitution used an unsupported overload and wrote no file. Retried with a plain string replacement.
- **Checks** — Resolved the Spec Kit constitution template and checked the Markdown diff. Application verification belongs to later phases.

### 30 November 2026 — Member A P3 requirements

- **Tool** — Codex, Spec Kit template and path resolvers, pdftotext, Git and Python.
- **Request** — Record the constitution approval and continue the Member A prompt pack with P3.
- **Changed** — Recorded the requester's approval and drafted the Member A index, 12 separate specifications and 12 requirements checklists, including the B handoffs and open integration questions. [Requirements index](specs/PA3-member-A.md) · [Approval record](docs/decisions/PA3-A-integration-decisions.md)
- **Checks** — Resolved all 12 module paths and verified 71 relative links and 36 requirement-to-acceptance pairs. Git diff whitespace check passed. Application behavior was not tested in this documentation step.

### 30 November 2026 — Member A P4 integration clarification

- **Tool** — Codex, Spec Kit prerequisite resolver, Node, Git and Python.
- **Request** — Record approval of the P3 requirements and continue to P4.
- **Changed** — Documented options and proposed dispositions for Q01–Q04, the shared data model, the scenario matrix and replay constraints. Linked the affected requirements and recorded the P3 requester approval. [Research](specs/_crosscutting/pa3-a/research.md) · [Decision register](docs/decisions/PA3-A-integration-decisions.md)
- **Checks** — The four existing PA3 mock tests passed. Validated 91 relative links and all P4 module requirement/acceptance references. The proposed C1–C11 walkthrough and new operations await review and implementation.

### 30 November 2026 — Member A P5 contract draft

- **Tool** — Codex, Git, Python and Node.
- **Request** — Record the requester's P4 approval and continue with the P5 contract-only draft.
- **Changed** — Documented Executive campaign and demo milestones, Applicant submission and owned list, Executive screening and review CSV, and the single-mock replay sequence. [API index](docs/api/README.md) · [Replay ledger](checks/pa3-contract-review.md)
- **Checks** — Verified 33 distinct endpoints and 44 documented examples, including structural and JSON checks. Replayed the 22 committed B examples against the current provider with an explicit request count. The existing integrated replay failed when it skipped CRLF fences and misread a multipart response. The proposed endpoints await implementation and full replay.

### 30 November 2026 — Member A P6 implementation planning

- **Tool** — Codex, Spec Kit plan setup, Git and Python.
- **Request** — Record the requester's approval of P5 and continue to P6.
- **Changed** — Added the 12 module plans, the shared architecture and verification plan, and a quickstart. Recorded peer approval and the contract-only staging commit as implementation prerequisites. [P6 plan](specs/_crosscutting/pa3-a/plan.md) · [Quickstart](specs/_crosscutting/pa3-a/quickstart.md)
- **Checks** — Ran Spec Kit plan setup for all 12 modules. Verified 129 relative links, 44 existing source references and 36 requirement/acceptance pairs. Git diff whitespace check passed. Runtime verification awaits implementation.

### 30 November 2026 — Member A P7 execution tasks

- **Tool** — Codex, Spec Kit task-template and prerequisite resolvers, Git, pdftotext and Python.
- **Request** — Record the requester's approval of P6 and continue to P7.
- **Changed** — Added 12 module task lists, 15 shared execution tasks, traceability and the nine-criterion rubric matrix. [Shared tasks](specs/_crosscutting/pa3-a/tasks.md) · [Rubric targets](specs/_crosscutting/pa3-a/rubric-matrix.md)
- **Checks** — Resolved all 12 module prerequisites. Verified 95 task IDs and their dependencies, 113 relative links and all nine rubric rows. All new behavior and evidence tasks are pending.
- **Correction** — The initial staged diff detected trailing-space Markdown hard breaks in the new documents. Replaced those hard breaks with explicit Markdown escapes before the commit.

### 30 November 2026 — Member A P8 audit

- **Tool** — Codex including a separate read-only review, Spec Kit analyze/checklist prerequisites, Git, GitHub CLI, pdftotext and Node.
- **Request** — Record P7 approval and continue through P9.
- **Changed** — Added the independent-review findings and P9 readiness checklist, and recorded the approval and entry gate. [Audit](checks/pa3-a-spec-audit.md)
- **Checks** — Resolved all 12 module prerequisites and checked the current remote staging head and its successful CI. On the draft worktree, 35 of 36 root tests passed. The contract replay failed before reaching new behavior because its parser skipped CRLF fences and handled a multipart response as a request.
- **Rejected** — P9 implementation did not start. The reviewed A contract is absent from staging, peer approval is pending, and playback and test-stack blockers remain open.

## 2026-11-30 — P8 remediation

Requester asked to correct P8 contradictions and the P9-opening checklist. Updated specs, shared/module plans/tasks, API draft, decision record, audit and checklist. Preserved constitution and original B examples. Fresh separate P8 reviewer found legacy browser CI migration and precontract inventory issues; assigned explicit corrections before router/contract merges. Static checks passed: 95 unique tasks with resolvable acyclic parsed dependencies, all 44 original B HTTP fences retained, and git diff --check. No source/test implementation, dependency install, build, PR, merge or passing runtime test claimed. P9 remains gated on actual review/staging/checker/grading evidence; historical prompt gaps stay explicit.

### 2026-11-30 - Final P8 review and P9 harness preparation

Tool: Codex. Request: complete the independent readiness audit and begin P9 with the B checklist incomplete.

Changed: final audit and readiness checklist. Local commit b028a45 pins 22 B examples and validates the 44-pair draft inventory. npm test passed 37/37. The stock CRLF replay previously skipped all example assertions. Provider, consumer, full live replay and staging CI remain pending.

### 2026-11-30 - Member A contract replay and Executive review

Tool: Codex with speckit-implement. Request: resume the existing Member A branch, preserve RED–GREEN chronology and continue all executable PA3 tasks.

The standalone replay checkpoint ed19bba failed at the missing Executive list. Commit 9fa2928 added the review provider and seeded completion milestone and passed the 44 contract cases, all 22 original B cases and the review regression. The full run passed 42/42. Lint, format check and build passed. Chrome verified C1/C3 and the existing B flows in the applicable modes. Nu passed 24 PA3 and nine PA2 renders. Named B review, joint D01 approval and the contract-only staging gate still block remaining dependent integration. See checks/pa3-a-execution-state.md.

### 2026-11-30 — Integrated Member A and Member B flow

- **Actor and tools** — Codex with speckit-implement, Git, Node, npm, Playwright, Vitest, React Testing Library, Chrome and W3C Nu.
- **Request** — Create a branch from the existing Member A HEAD, continue without waiting for Member B review, adapt Member B where necessary, commit each feature, then push and open a PR. The original text is recorded in brief.md.
- **Changed** — HashRouter and a shared session in a71336f, Applicant submission and owned dashboard in c295ff8, Executive review in 2d11fe4, campaign-specific schedules, interviews and results in d1a094b, and API-backed compatibility routes in 8dc6001.
- **Checked** — The integrated browser flow followed two newly submitted positions through separate screening outcomes and one published result. The seeded flow and all four mock modes passed. Root tests passed 42/42, including both replay lanes. Five component cases passed. Nu passed 33 integrated renders and nine alias renders. See checks/pa3-integrated-verification.md.
- **Correction** — The unknown-route assertion initially timed out against the old route fallback. HashRouter now renders a dedicated not-found view. The spacing-sensitive theme regression then failed after formatting, so its source assertion was redirected to the active shared toggle and the browser check verifies persistence after reload.
- **Correction** — Component tests initially loaded React from both installs and threw an invalid hook error. Test dependencies now live in client and the root command delegates there. A subsequent file-input test showed the simulated list was not copied into FormData by jsdom. Apply now reads the native selected File and sets the multipart field explicitly, with both component and browser regressions.
- **Rejected** — Replacing seeded fixtures with new demo records, claiming the lecturer's score from a local run, and copying the original PA2 screens into the active PA3 aliases.

### 2026-11-30 — Member B scheduling review corrections

- **Tools** — Codex with speckit-implement, Node tests, Playwright and Git.
- **Request** — Implement the three findings raised on PR #10. The review reproduced mutable referenced slots, double booking across campaigns and an invalid closing date surviving publication.
- **Changed** — Committed the scheduling rules in the contract first, then added HTTP regressions and provider guards for all three cases.
- **Checked** — The failing HTTP assertions observed 200 for each prohibited write before the respective fix. Root tests passed 43/43 with both replay lanes, five component tests passed, and lint, formatting, build and the integrated walkthrough passed.

## PA#4

### 2026-12-05 — PA4 Go Backend Specs, Implementation, Contract Replay, and Security Tests

- **Tools** — Antigravity CLI (`/100x`), Go 1.26 (`go vet`, `go test`, `go build`), Docker (`postgres:17`, `golang:1.26-bookworm`), `tools/contract-check.mjs`, Git.
- **Request** — Create modular PA4 Spec Kit artifacts (specs, plans, tasks) and implement the full ClubFlow PA4 Go backend (Chi v5 + `pgx/v5` + PostgreSQL 17 + Testify) under the lecturer-approved Go backend policy in `.specify/memory/constitution.md`.
- **Changed** —
  - Created 5 modular PA4 Spec Kit folders (`specs/pa4-01-foundation-auth` through `specs/pa4-05-interviews-results-ops`) with `spec.md`, `plan.md`, and `tasks.md` in commit `2547e6d`.
  - Aligned `docs/api/` (`README.md`, `02`, `04`, `05`, `06`, `07`, `08`) with `## Changes` entries for automated `tools/contract-check.mjs` replay in commit `a3edd5c`.
  - Implemented `server/migrations/001_init.sql`, `server/cmd/seed`, `server/cmd/api`, layered `server/internal/{config,auth,storage,domain,repo/postgres,service,httpapi,app}`, `server/Dockerfile`, `server/.env.example`, `BACKEND.md`, and real PostgreSQL 17 HTTP integration tests (`TestR1`–`TestR8`, `TestS1`–`TestS5`) in commit `8e44b81`.
- **Correction (real bug caught by `tools/contract-check.mjs`)** — On the first live replay against PostgreSQL 17, `PUT /api/campaigns/recruitment-2026/interview-setup` with identical seeded data marked draft schedule `S01` stale (`revision=2`) because `setupEqual` compared slices positionally while PostgreSQL `ORDER BY` sorted `position_id` alphabetically (`communications` before `content-creator`). Fixed `setupEqual` in `server/internal/service/campaign_service.go` to compare rooms, slots, positions, and interviewers as sets by ID; replay then passed `44/44` with `0` failures.
- **Correction (contract format mismatch caught by `tools/contract-check.mjs`)** — `tools/contract-check.mjs` did not match combined `GET, PUT` rows in `docs/api/README.md`, did not parse `--form-string` flags in `05-applications.md` curl blocks, and expected empty answer bodies for non-JSON CSV/PDF responses. Split the two combined rows, switched `--form-string` to `-F`, bound deterministic freshly-seeded replay IDs (`camp-2`, `dept-3`, `pos-3`, `A07`), and recorded each change under `## Changes`.
- **Rejected** — Using an ORM, adding a fallback default for `JWT_SECRET`, or mocking PostgreSQL repositories in R1–R8/S1–S5 HTTP integration tests.
- **Checked** — `gofmt -l server` empty, `go vet ./...` exit 0, `go test -v -p 1 -count=1 -timeout 4m ./...` 20/20 PASS in 8.1s against real PostgreSQL 17, `node tools/contract-check.mjs --base http://127.0.0.1:3001` 44/44 PASS (33/33 endpoints), `cd client && npm run build` PASS.

### 2026-12-07 - PA4 test failures and 100x rerun

- **Tools** - Codex with the Spec Kit 100x companion, Go, PostgreSQL 17, Git Bash, Playwright and GitHub CLI.
- **Request** - Fix the failing tests on the current PA4 branch.
- **Changed** - At PA4 baseline c44d869, the S2 subprocess discarded Windows' temporary-directory settings. The integration race suite failed before the API reached JWT validation. Commit c6be943 preserves the Go environment, supplies a writable temporary directory and requires the startup diagnostic. An invalid database URL keeps a regression from reaching a database.
- **Changed** - Commit 591693f pins LF for the covered sources, eliminating 12 stale statuses caused by Windows checkout conversion. Reviewed and reran the other 21 PA3 rows before syncing. Updated the six PA4 ledger commands to include the integration build tag added in c44d869 and use an explicit disposable database instead of a hardcoded development DSN.
- **Checked** - The targeted S2 test passed. The full Go race and integration suite passed against PostgreSQL 17, including R1-R8/S1-S5. The full PA3 replay passed 43 of 43 without skips. The browser route and HTML check passed all nine combinations. Lint and format check passed. 100x reported 33 holding sampled properties and no stale or failed rows.
- **Evidence limits** - The 100x status retains its warning about manually recorded RED evidence. Historical RED files were preserved. The PR #13 test jobs were already green before these local fixes. The separate Pull request labels run reported startup_failure with no jobs or log.

## PA#5

### 2026-12-06 — Human-only governance, release decisions, and honesty calibration

- **Tool** — `none` (human-only team decisions by Huynh Thanh Phuc `24121705` and Nguyen Diep Than `24127120`).
- **Request** — Review and retain human ownership of irreversible repository, database, and academic-integrity actions rather than delegating them to an assistant.
- **Changed** — Kept PR merge approvals into `staging`/`main`, tagging `final`, secret/account hygiene, and final self-assessment score calibration under human sign-off; verified zero `.env` files or live secrets exist in git history.
- **Rejected** — Delegating direct pushes to `main`, automated database resets on shared environments, or allowing the assistant to fabricate self-assessment scores or rewrite historical `AI-LOG.md` entries.
- **Checked** — `git log --all -- "**/.env"` (0 results), `git grep` secret-pattern scan (0 matches), and branch protection / PR policy history on GitHub Actions.

### 2026-12-06 — PA5 Harness Dossier, Fresh-Clone Gate Verification, and Grind Review

- **Tools** — Antigravity CLI (`/100x` with grind mode), Git, GitHub CLI (`gh`), Docker (`postgres:17`), Node 26 / npm, Go 1.27, Headless Firefox (for GitHub Actions screenshot).
- **Request** — Complete PA#5 Harness and AI Dossier (`AGENTS.md`, `HARNESS.md`, `AI-LOG.md`, `SELF_ASSESSMENT_REPORT.md`, `checks/gates-final.txt`, `checks/ci-runs.png`, root `.env.example`) and run `100x` grind review rounds to verify everything.
- **Changed** —
  - Updated `AGENTS.md` in `ef41df6` to cover the full React/Vite/Tailwind + Go/Chi/pgx/PostgreSQL 17 stack, exact gate commands matching `HARNESS.md` and `.github/workflows/ci.yml`, and an explicit `## Never` list tracing directly to PA#3 and PA#4 incidents.
  - Added root `.env.example` without secret values in `8b6ba12`.
  - Rewrote `HARNESS.md` in `42f4db2` with all 7 required PA#5 sections (Team, The gates, How to run them, Rules file timeline, Self-review with 4 real incidents across PA#3 and PA#4, Human gates, and What we would change), and fixed the Docker PostgreSQL readiness check in `888e8c7` after the first fresh-clone run caught an `initdb` race where `pg_isready` succeeded before `clubflow_dev` existed.
  - Captured genuine multi-milestone GitHub Actions history (PA#3 and PA#4, including red runs followed by green fixes) into `checks/ci-runs.png` and executed all 12 documented gates in a fresh clone into `checks/gates-final.txt`.
  - Updated `SELF_ASSESSMENT_REPORT.md` to score all 6 PA#5 rubric criteria with concrete evidence and a candid `What we did not manage` section.
- **Rejected** — Rewriting or editing any PA#2–PA#4 `AI-LOG.md` entries, weakening or `.skip`-ing any lint/format/test gate, staging the owner's untracked reference folders (`rubric/`, `ia6/`, `tools/`), or pushing directly to `origin`.
- **Checked** — Verified `git diff c44d869 -- AI-LOG.md` is purely append-only; verified every commit hash cited in `HARNESS.md` exists in `git log`; ran all 12 documented gates in a fresh clone with disposable PostgreSQL 17 (`checks/gates-final.txt`) and ran planted-failure proofs to confirm gates exit nonzero on defects.

### 2026-12-07 — Member A harness and AI dossier specification

- **Actor and tools** — Codex with the Spec Kit template and path resolvers, Python and Git.
- **Request** — Build Member A's PA5 specification from the final master plan. [Requester input](brief.md#pa5-member-a-specification-request--2026-12-07)
- **Changed** — Added the Member A specification and quality checklist. Matched the six scoring criteria to the official PA5 rubric and documented B's CI and release evidence handoff. The local Spec Kit pointer now resolves to the PA5 draft. [Specification](specs/029-pa5-member-a-harness/spec.md)
- **Rejected** — Treating local verification notes as proof of hosted red-to-green runs or counting an unverified incident toward the rubric minimum.
- **Checks** — Verified four stories, twelve requirement mappings, eight relative links and six official rubric weights totaling 100. Team review and release evidence are pending. [Requirements checklist](specs/029-pa5-member-a-harness/checklists/requirements.md)

### 2026-12-07 — Member A dossier implementation

- **Actor and tools** — Codex assisting Member A, using Spec Kit, Git, GitHub Actions, Node, Edge and Go.
- **Request** — Start the PA5 Member A implementation. [Requester input](brief.md#pa5-member-a-implementation-request--2026-12-07)
- **Changed** — Added the seven dossier sections, PA5 rules, the provisional six-row score, and the local evidence report. Preserved the PA3 score report as a snapshot and appended the actual request. [Dossier](HARNESS.md) · [PA5 assessment](SELF_ASSESSMENT_REPORT.md)
- **Rejected** — Counting the hosted browser setup failure as a browser assertion failure, treating the available PA3 packages as confirmed Classroom submissions, or calling a development run a clean `final` checkout. Release approval and official release evidence remain with the team.
- **Checks** — Verified the real Actions red-to-green sequence, 43 Node tests, five client tests, format, lint, a redirected production build, nine route/viewport cases, 33 integrated HTML renders, Go unit tests and vet. [Evidence and scope](checks/pa5-member-a.md)

### 2026-12-07 — Final UI upgrade (PR #17), 3-round UI grind, and PA#5 rubric remediation (`fazeisfaze`)

- **Tool** — Antigravity CLI (Gemini 4 Neon + Superdesign CLI + `ui-ux-pro-max` skill + independent `pro` judge subagents)
- **Request** — Upgrade the full ClubFlow frontend (`client/`) to Bento-Box Modern Flat Design with Superdesign and `ui-ux-pro-max`, upgrade Application Review (`ReviewDetail`) and Schedule Timetable (`Editor` modal `<dialog>`), run a multi-round `/100x-grind` UI audit across Light/Dark and Desktop/Mobile, merge PR #17 (`ef7a1b0`), and run a `/100x-grind` PA#5 rubric audit to close every evidence gap before final tagging.
- **Changed**
  - Upgraded `client/assets/css/styles.css`, `Shared.jsx`, `ThemeToggle.jsx`, `PublicCampaign.jsx`, `Workspace.jsx`, `Review.jsx` (KPI Bento cards + `Chi tiết hồ sơ` `<dialog>`), `Schedule.jsx` (responsive mobile stacked timetable + pop-up `Chỉnh lượt` `<dialog>`), `CampaignEditor.jsx`, `Results.jsx`, `Setup.jsx`, `Interviews.jsx`, `MyApplications.jsx`, and `Apply.jsx`, rebuilt `client/dist/`, and merged via PR #17 (`f4191b4` / `ef7a1b0`, 9/9 green CI checks).
  - Fixed all issues caught by the 3-round independent UI grind across 100 Playwright captures (Dark Mode `Đăng xuất` and `Save as Draft` white-on-white blockers, `#/pa3/review` mobile overflow `391 > 360`, `#/pa3/schedule` mobile clipping, Dark Mode `#0369a1` 5.93:1 contrast and hover states, Dark Mode Bento/KPI top accents, disabled `Reject` legibility, and `#/pa3/campaign` mobile `Department name` `27.3px` width crush caught in Round 2; Round 3 reached `Ready to ship: yes` with 0 blocker/major/minor).
  - **Append-only historical reconciliation (PA#2 archive & Student ID):** Preserved historical `AI-LOG.md` lines untouched. Explicitly recording two discrepancies found during PA#5 audit: (1) `checks/pa5-member-a.md` notes that the local PA#2 archive `24127105-24127120_94.zip` (`AI-LOG.md` SHA-256 `7f2d69985660aac1a822a18c095e3e4af9e258528f57bed4fe3524621a127ab9`) differed on lines 33, 56, 64, and 92 from git commit `ba52917`, and the PA#4 Classroom zip was not available locally; (2) Huynh Thanh Phuc's official Student ID is `24127105` (correcting the transposed typo `24121705` in current root docs `HARNESS.md`, `SELF_ASSESSMENT_REPORT.md`, `BACKEND.md`, `FRONTEND.md`, `PROTOTYPE.md`, and `brief.md` while keeping historical `AI-LOG.md` lines unmodified).
  - Switched `.github/workflows/labeler.yml` from `pull_request_target` to `pull_request` to resolve `startup_failure`, generated verbatim planted-failure transcripts in `checks/planted-failures.txt`, refreshed `checks/gates-final.txt` from a fresh clone including all 4 Playwright/Nu HTML checks and PostgreSQL 17 integration tests, updated `checks/ci-runs.png` through Dec 7, and recalibrated `SELF_ASSESSMENT_REPORT.md` honestly to `91/100`.
- **Rejected**
  - Rejected remote Google Fonts (`Fira Code` / `Fira Sans`) suggested by `ui-ux-pro-max` in favor of local system sans + monospace stacks to uphold `AGENTS.md` zero-CDN / zero-remote-font rules.
  - Rejected translating `CampaignEditor.jsx` English labels (`Save as Draft`, `Publish Campaign`, `Preview Campaign`, etc.) into Vietnamese because `scripts/check-pa3-a-campaign.mjs` asserts those exact English labels.
  - Rejected rewriting historical `AI-LOG.md` lines (including the `24121705` typo or the 4 PA#2 lines) in place, preserving strict append-only chronology instead.
- **Verification** — `npm run format:check`, `npm run lint`, `PA3_FULL_REPLAY=1 npm test`, `npm run test:client`, `npm run build`, `npm run test:browser`, `node scripts/check-pa3-a-campaign.mjs`, `node scripts/check-public-campaign.mjs`, `MOCK_MODE={normal,slow,error,empty} node scripts/check-pa3.mjs`, `gofmt`, `go vet -tags integration ./...`, `go test -race ./...`, `go test -race -tags integration ./...`, `go build ./...`, `actionlint@v1.7.11`, and `bash -n .specify/scripts/bash/*.sh` all passed in a fresh clone (recorded in `checks/gates-final.txt`).

## Post-course planning

### 2027-01-12 — Applicant registration design

- **Tool** — Codex with Spec Kit Specify and Plan, with read-only research on existing authentication, Google OpenID Connect and Railway email delivery.
- **Request** — “Đọc code và dùng speckit xây dựng kế hoạch implement đăng ký tài khoảng, và thêm chức năng đăng ký bằng email google.”
- **Changed** — Drafted both Applicant signup journeys, PostgreSQL upgrade, API proposal, verification plan and the proposed change to Article II. [Specification](specs/030-applicant-registration/spec.md) · [Implementation plan](specs/030-applicant-registration/plan.md).
- **Rejected** — Email-only account linking, public elevated roles and adding external services to the offline grading flow. Scope amendment and contract review remain pending, and this change only adds planning documents.
- **Checked** — Spec Kit resolved the feature directory and all Phase 1 artifacts. Validated Markdown links, headings and requirement IDs. No runtime tests were performed for the proposed behavior. Full working-tree whitespace check reported pre-existing CRLF issues in `client/dist/index.html`.

### 2027-01-12 — Applicant registration branch and execution checkpoint

- **Tool** — Codex with Git, Spec Kit Tasks and the Spec Kit Implement prerequisite checks.
- **Request** — Create a feature branch and implement the registration plan using Spec Kit.
- **Changed** — Created `feat/applicant-registration` from Railway commit `e0a9762`; generated the 23-task register and drafted ADR 0002 for scope and contract review. [Tasks](specs/030-applicant-registration/tasks.md) · [Proposed ADR](docs/decisions/ADR-0002-applicant-registration-scope.md).
- **Checked** — Spec Kit found `tasks.md` and all design artifacts. Task numbering, new document links and whitespace passed. The existing Go unit race suite exited 0.
- **Checkpoint** — T001–T002 complete. T003 requires peer approval of the scope, shared API and migration. T004 is the reviewed contract commit. Runtime code, schema, dependencies and deployment are pending.

### 2027-01-12 — Implement Applicant registration on the feature branch

- **Tool** — Codex, Spec Kit, Go, disposable PostgreSQL 17.12, npm, Playwright and Git.
- **Request** — Implement on the separate branch without waiting for teammate approval, commit, push and open a pull request.
- **Changed** — Committed the registration contract first, recorded a failing unit test before implementation, then added verified email/password signup, Google signup and sign-in, migration and role-aware Apply return. Both public signup methods default off.
- **Rejected** — Linking accounts by matching email, provisioning elevated roles via signup, reseeding a shared database, and staging unrelated workspace edits.
- **Checked** — Root PA3 replay 43/43 (44 contract examples), React tests 8/8, build, lint, formatter, browser/Nu and all four PA3 mock modes passed. Go vet, unit/race, build and the PostgreSQL integration suite passed. A targeted PostgreSQL run verified populated upgrade, email verification/resend/expiry, concurrent verification, account access after API recreation, Google account reuse and one-use session exchange. The provider verifier passed signed synthetic claim tests. Live Google and email delivery on Railway remain pending.

### 2027-01-12 — Choose Applicant or Executive during signup

- **Request** — Continue on `feat/applicant-registration` and let users select Applicant or Executive at registration.
- **Changed** — Updated the contract first, added both roles to email and Google signup, and bound Executive invitations to verified email. Migration 003 preserves the requested role across registration steps. Returning Google accounts retain their stored roles.
- **Rejected** — Public self-assignment of Executive privileges and changes to the PA6 baseline.
- **Checked** — Recorded a failing invitation unit test before implementation. React tests 9/9, full PA3 replay 43/43, lint, build, two Playwright walkthroughs, Go race unit tests and the PostgreSQL 17 integration race suite passed. New HTTP checks covered Executive signup, refusal of mismatched email and preservation of the Google account role on subsequent sign-in. Railway was not changed.

### 2027-01-12 — Railway dotenv templates

- **Request** — Provide separate frontend and backend Railway dotenv files and update PR #21.
- **Changed** — Added import templates with private service references, backend-only credential fields and default-off signup flags. Documented the Railway service roots and persistent upload path.
- **Checked** — Both dotenv templates parsed with the expected ports, reference syntax, default flags and blank credential fields. Verified the scoped Git diff. Railway settings were neither changed nor validated.

## PA#6 test case design

### 2026-12-24 — Manual acceptance test cases

- **Request** — Use the final project brief and PA6 rubric to design five test cases per required feature and report them without execution.
- **Changed** — Added [PA6 test case report](PA6_TEST_CASE_REPORT.md) with 55 manual cases for F1-F11, a map to rubric items B1-B5, and separate PDF size boundaries for the UI and Go API.
- **Verification** — All cases are marked `Not run`. No application, API, database or automated test suite was executed for this report.

### 2026-12-24 — Execute PA6 acceptance cases

- **Request** — Execute the 55 PA6 acceptance cases and commit the results.
- **Checked** — Ran 52 Go API checks with PostgreSQL 17.12 and 39 focused Playwright/Chrome checks against the PA5 final commit `0f55ee5c`. The browser walkthrough also completed through publication and notifications. [PA6 test case report](PA6_TEST_CASE_REPORT.md)
- **Result** — 54 passed and one failed. F1-04 retained two public Apply links after closure, while the Apply form and submission API enforced the closed state. Test writes used a disposable local database and synthetic CVs.

### 2026-12-24 — Fix closed public campaign Apply links

- **Request** — Fix F1-04 and add three F1 cases without executing the new cases.
- **Changed** — M06 now uses the published campaign's `acceptingApplications` field to gate per-position Apply actions. Rebuilt the frontend assets. Kept the original seed and updated the browser harness to use a separate published campaign for its open Apply assertions.
- **Checked** — The closed-campaign browser assertion first exited 1 with two Apply links. After the fix, F1-04 passed in Chrome with the Go API and PostgreSQL 17.12. The public browser gate, frontend build, lint, format check, full PA3 replay (43 tests) and existing PA3 client tests (9 tests) all exited 0.
- **Reported** — Added F1-06, F1-07 and F1-08 to the report and Vitest. All three are `Not run`. [PA6 test case report](PA6_TEST_CASE_REPORT.md)

### 2026-12-24 — Run the additional F1 tests

- **Request** — Run the three new F1 cases and commit the results.
- **Checked** — `npm --prefix client run test:client -- src/features/public-campaign/public-campaign.client.test.jsx` exited 0. F1-06, F1-07 and F1-08 all passed with Vitest and mocked API responses. [PA6 test case report](PA6_TEST_CASE_REPORT.md)

### 2026-12-26 — Prepare the PA6 presentation

- **Request** — Create three English slides on the implemented scope and approvals, local architecture, and remaining gaps.
- **Changed** — Created the editable PowerPoint and rubric-named PDF for submitted commit `0f55ee5`. Used the PA6 acceptance report for real-API evidence and identified the closed-campaign Apply fix as a later retest. Added workflow context to the PowerPoint speaker notes.
- **Checked** — The Open XML validator reported no errors and found three slides with notes. Chromium rendered all three pages without text overflow. The extracted PDF text matched every visible PowerPoint text element.

### 2026-12-26 — Rehearse the PA6 scoring-form demo

- **Request** — Prepare a live demo script covering all eleven features in the 60-point form.
- **Changed** — Wrote [the PA6 runbook](PA6_DEMO_SCRIPT.md) and [the F7 fixture helper](scripts/prepare-pa6-review-fixture.mjs). The helper uses the public HTTP contract and seeded demo identities to create a separate pagination campaign. The two main-flow applications are created live.
- **Checked** — An isolated checkout of `0f55ee5` completed the Chrome walkthrough against Go and PostgreSQL 17.12. The F7 fixture displayed page 2 and exported all 21 filtered rows. Live IDs A28 and A29 survived reload, the schedule refused both unassigned and overlap cases, and the two assessments, Pass/Fail outcomes and two notices persisted. A separate browser pass verified all three role homes, sign-out, protected-route return, HTTP 403 and the baseline closed-campaign link defect.
- **Gate results** — Format, lint, fixture syntax and the full PA3 replay exited 0. The replay passed 43/43 tests, including 44 contract examples. The seven-minute cue sheet has not been timed with human presenters.
