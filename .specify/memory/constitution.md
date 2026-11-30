<!--
Sync Impact Report (2026-11-30)
- Version 1.1.0 proposal → 1.2.0 proposal.
- Updates routing and expands the PA3 staging workflow. No principles removed.
- Joint team review and ratification commit pending.
- Requester approved the 1.2.0 amendment on 2026-11-30. Member B review remains pending.
-->
<!--
Sync Impact Report — merged constitution (2026-11-29)
- Source A: constitution.md, proposed full-project 1.0.0 (primary; retained as technical authority).
- Source B: constitution(1).md, PA#2-focused 1.0.0 scaffold (secondary; carried forward where compatible).
- Proposed merged version: 1.1.0, pending actual approval and commit by both team members.
- Preserved from Source B: the linked three-screen PA#2 narrative and index.html entry;
  navigation must never imply a state transition; internally coherent fixture data;
  static-page JavaScript-off / relative-link / prebuilt-CSS requirements; PA#2 evidence
  verification at 360/768/1280; original amendment/ratification history caveat.
- Primary-source choices preserved: React+Vite+Tailwind+React Router v7 BrowserRouter;
  Go+Chi v5+pgx/v5+PostgreSQL 17+Testify; Spec Kit, contract-first and TDD;
  C1–C11 / R1–R8 / S1–S5; offline grading and PA#5 harness.
- Superseded or qualified: the old PA#2-only scope is not a cap on PA#3–PA#6;
  static HTML restrictions do not apply to the React runtime; a local REQUIREMENT.md
  does not override an official milestone-specific rubric; the old document's
  suggestion that PA#2 could use React does not override the PA#2 static-page rubric.
- Follow-up: verify the original 2026-11-09 amendment's historical provenance and
  first actual ratification date, capture the real Go lecturer exception,
  and record adoption as an authentic Git commit (do not backdate or fabricate).
-->

# ClubFlow Project Constitution

> **Version:** 1.2.0 (PA3 amendment proposal dated 2026-11-30; effective only after both team members approve and a real Git commit)

The requester approved this amendment on 2026-11-30. See the [governance approval record](../../docs/decisions/PA3-A-integration-decisions.md#p2-governance-review) for the remaining ratification steps.
> **Prepared / last edited:** 2026-11-29  
> **Project:** CSC13008 / 24KTPM1 — ClubFlow  
> **Applies to:** preserved PA#2 historical baseline; all PA#3, PA#4, PA#5, PA#6 work; all 26 module specifications (M00–M25); both developers; all AI agents and agent skills.  
> **Canonical Spec Kit location:** `.specify/memory/constitution.md` (this `constitution.md` is the deliverable to place there).  
> **Related short agent rules:** root `AGENTS.md` MUST point to this constitution and contain the actual stack, runnable commands, and a short never-list.  
> **Language:** English for specifications, contracts, tests, documentation, and evidence; Vietnamese is permitted in user-facing UI.

## Preamble — purpose and authority

ClubFlow manages **one club's recruitment process** from a published campaign to applications, CV screening, interview scheduling and confirmation, assessments, and published results with in-app notifications. It must protect the identity, authorization, ownership, and independence of **each application**, even when one student applies for multiple positions.

This constitution is the **governing engineering policy**, not a one-time project plan. Every feature specification, architecture decision, implementation, test, PR, agent prompt, quality gate, milestone submission, and final demonstration MUST comply with it. Agents MUST read it **before** creating or altering a specification or code. The constitution does not itself certify that any feature, test, lecturer exception, Git commit, or milestone evidence exists.

**Normative language:** MUST/MUST NOT are non-negotiable; SHOULD is the default unless an ADR records an approved reason; MAY is optional. `[RUBRIC]` identifies lecturer requirements; `[BRIEF]` identifies ClubFlow product scope; `[PROJECT POLICY]` identifies the team's engineering decision; `[DECISION REQUIRED]` requires explicit human clarification or an ADR.

**Conflict resolution (highest authority first):**

1. Current lecturer-issued **milestone-specific rubric**, subject only to a documented lecturer-approved exception that explicitly applies to the affected requirement.
2. ClubFlow final project brief and valid, publicly documented product-owner decisions within their authority; product owners cannot overrule a rubric.
3. Recorded lecturer-approved exception for Go backend as described in `ClubFlow_FINAL_MASTER_PLAN_UPDATED.md`, **when supported by authentic lecturer communication** retained in `docs/decisions/ADR-0001-approved-go-backend.md`.
4. This constitution and approved Architecture Decision Records (ADRs).
5. `ClubFlow_FINAL_MASTER_PLAN_UPDATED.md` (implementation roadmap), module specs, `docs/api/`, and tasks, each within its own responsibility. **For exact HTTP interface behavior, `docs/api/` is the single source of truth** once ratified; it MUST comply with higher-level rules.
6. Existing code and agent-generated output. Existing implementation never justifies violating a higher-level source.

**Legacy merge rule:** The previous PA#2 constitution (`constitution(1).md`, version 1.0.0 with an unconfirmed ratification date) is a historical policy source, not a parallel constitution. Its still-applicable product invariants and its historical static-prototype obligations are integrated below. Where it conflicts with a lecturer rubric or the current, more complete full-project policy, the higher authority and this merged policy prevail. Prior versions and PA#2 deliverables MUST remain available in real repository history; do not rewrite them to imply that later rules existed earlier. The earlier file records **Last Amended: 2026-11-09**; this is historical metadata, not proof of a ratification or Git commit.

The original PA#4 PDF specifies Express. The master plan records a **user-supplied lecturer exception permitting Go** for PA#4–PA#6 and an alternate offline Docker testing procedure. This constitution adopts Go under that documented assumption. It does **not** invent an instructor message, claim that a screenshot has already been saved, or assume Chi itself was explicitly approved. **Go Chi is the team's new router choice:** it remains built on Go `net/http`; the team MUST check that the actual exception allows the selected Go libraries and record any further clarification in the ADR. PA#3's Node-built-in mock remains compulsory and is **not** replaced by Go.

---

## Foundational principles — carried forward across the entire project

The former PA#2 constitution established five enduring principles. They remain binding in the modern full-project implementation, **with PA#2-only delivery mechanics explicitly limited to PA#2**:

1. **Connected, truthful workflows.** Navigation alone MUST NOT create applications, change screening decisions, assign interviews, or confirm a schedule. Every mutation MUST correspond to a documented user action and, for PA#3 onward, the contract-defined API response.
2. **Recruitment and schedule integrity.** Campaign dates, application identities, screening state, interviewer qualifications, availability, room allocation, conflict reports and counts MUST agree across all views and fixtures.
3. **Per-application ownership.** A student applying for two positions creates independent applications, with isolated screening decisions, notes, interviews and results. Privacy is enforced at the real API, not merely by hiding a control.
4. **Accessible, responsive delivery.** Preserve semantic HTML, W3C validity and usability at 360/768/1280px. Static no-JavaScript/relative-file-link restrictions belong to PA#2; PA#3–PA#6 instead require the specified React routing/build behavior.
5. **Honest scope and evidence.** The lecturer's Fix these list, the brief's Not Building list, real checks and verifiable history override convenience or an agent's unsupported claim.

## Article I — locked technology decisions

| Layer | Required choice | Constraints |
|---|---|---|
| Frontend | **React + Vite** in `client/` | No Next.js, Remix framework mode, Vue, or competing JS application framework. |
| Styling | **Tailwind CSS** | Build/bundle stylesheet; one spacing scale and responsive design system; no second CSS framework. |
| Routing | **React Router v7, `HashRouter`** | Preserve existing hash URLs and verify direct opens and reloads from the static production build. |
| Client data | Single `client/src/lib/api` transport; `AuthContext` + hook | API data only, relative `/api` requests, role guards; no role inferred from URL. |
| PA#3 mock | `mock/server.mjs` using **only Node built-in modules** | No npm install for the mock, stable demo tokens, four required modes. |
| Real backend | **Go + `github.com/go-chi/chi/v5`** in `server/` | Chi supplies HTTP routing/middleware; standard `net/http` request/response types. No Express fallback or Node proxy inside Go. |
| PostgreSQL access | **`github.com/jackc/pgx/v5/pgxpool` (pgx)** | `pgx` is the chosen implementation of “PG”; parameterized **raw SQL**, no ORM. |
| Database | **PostgreSQL 17** | Local/offline-compatible via `DATABASE_URL`; versioned SQL migrations, deterministic seed. |
| Backend testing | Go standard `testing` + **`github.com/stretchr/testify`** | Use `require` and `assert` appropriately; `net/http/httptest.NewServer` and **real PostgreSQL** for HTTP integration. |
| Client testing | **Vitest + React Testing Library** | Behavior-oriented component tests; network responses supplied via contract-conformant test adapters/mock. |
| Quality/automation | `gofmt`, `go vet`, ESLint, Prettier, tests, GitHub Actions | Quality checks MUST fail on genuine violations and run consistently locally and in CI. |
| Agent process | Spec Kit + project agent skills | Spec-driven, contract-first, test-driven; all actions traceable to real human/agent work. |

**Dependency policy.** Packages MUST be intentionally selected, recorded in `FRONTEND.md` or `BACKEND.md`, locked (`client/package-lock.json`, `server/go.mod`, `server/go.sum`) and reviewed. New dependencies REQUIRE a stated purpose, impact on offline grading, and human review. No library may require internet during PA#4 offline runtime/tests. Chi, pgx, and Testify MUST appear in the actual Go dependency graph before backend code uses them. Do not claim a package is installed until it is in the repository.

**Layer boundaries (Go):**

```text
client (React + React Router + Tailwind)
    | relative /api (Vite server.proxy + preview.proxy)
    v
Chi router -> middleware -> controllers (HTTP DTOs and response mapping)
                            -> services (business rules, transactions, ownership)
                            -> domain/entities (pure state and invariants)
                            -> ports/interfaces -> repositories/postgres (pgx raw SQL)
                            -> PostgreSQL 17
```

- **Entities/domain:** types, state machines, deterministic invariant helpers; no HTTP/SQL/disk I/O.
- **Ports:** small consumer-owned repository, clock, and file-storage interfaces; no Postgres implementation or Chi types.
- **Repositories:** pgx queries, indexes, scanning, transaction adapters; all request values via `$1`, `$2`, …; dynamic columns/sort by explicit allowlist.
- **Services:** use cases, R1–R8, authorization/ownership checks, transaction boundaries; NO `http.Request`/`http.ResponseWriter`, route logic, or raw SQL.
- **Controllers:** parse/validate path, query, multipart, JSON; invoke services and map typed outcomes to **documented** HTTP status/error schema; NO SQL or scheduling algorithm.
- **Chi routes/middleware:** mount `/api`, inject dependencies, authenticate/authorize, apply request limits, recover safely; NO business decisions solely in frontend/middleware.
- **Composition:** dependency wiring only in `server/internal/app` and `server/cmd`; avoid cycles and imports between unrelated feature implementations.
- **Go test doubles:** permitted for isolated unit tests; **never** substitute mocked repositories for the official HTTP + PostgreSQL rule/security integration tests.

## Article II — immutable product scope and identities

**Required actors:** `Visitor` (anonymous public view), `Executive`, `Applicant`, and `Interviewer` (three authenticated roles). A department is not an access role. Role is resolved from the validated JWT and/or trusted DB record, never from a request body's `role` field.

**Scope boundary:** one club; at most one active recruitment campaign at a time; one interview day per campaign; provided demo accounts rather than self-signup; one CV-screening decision per application; at most one interview and one assessment for an application. An applicant may submit a **separate** application for multiple positions in the same campaign.

**Required C/F mapping:** all eleven are mandatory and must be reachable with real interactions:

| Step | Feature | Responsibility | Relevant server checks |
|---|---|---|---|
| C1 / F1 | Published campaign | Visitor reads complete published campaign, positions, quota and requirements; Apply requires sign-in. | Public projection |
| C2 / F2 | Sign-in, roles, sign-out | Each role gets a distinct landing view; return to originally requested route. | S4, JWT |
| C3 / F3 | Draft, preview, publish campaign | Executive manages details, departments/positions/quotas and field errors. | R1, R7 |
| C4 / F4 | Interview setup | Executive assigns interviewers/positions, slots, pre-existing rooms, duration. | R5 inputs |
| C5 / F5 | Apply | Student info, CV, statement, club slots; distinct positions, duplicate handling. | R2, R3, S5 |
| C6 / F6 | My applications | Applicant sees only own per-position status, confirmed schedule, published result. | S4 |
| C7 / F7 | Review applications | Executive statistics, search/filter/sort/page, CSV, readable drawer, private note, individual shortlist/reject. | R4, S4 |
| C8 / F8 | Draft schedule | Generate, Proposed/Unassigned/Conflict reasons, Edit/Resolve/Assign/Save/Export. | R5, R6 |
| C9 / F9 | Confirm schedule | Explain blockers; successful confirmation locks campaign, screening and schedule. | R7 |
| C10 / F10 | Assigned interviews/assessment | Interviewer sees only own assignments/CVs, submits one assessment after confirmation. | R8, S4 |
| C11 / F11 | Results/notifications | Executive records and publishes Pass/Fail per application; applicant sees result and in-app notice. | R8, S4 |

**Non-goals (MUST NOT silently expand):** multiple clubs/campaigns, student registration/password recovery, university verification/SSO, dynamic room creation/campus booking, external calendar optimization, AI CV screening, advanced analytics, detailed audit system, event/member management, chat/video/payments, native mobile application. M25 calendar export (`.ics`) is a **separately approved optional B5 extension**, not permission to sacrifice C1–C11.

**Prototype defect prevention:** all screens use one coherent campaign/interview timeline; route titles match their content; the review drawer does not obscure the list; statistics come from API data; conflicts correspond to real overlap; fixtures never assign the same person both Applicant and Interviewer; no claims of “verified students”; no irrelevant template footer. **All fixtures and examples MUST be internally coherent:** timestamps, statuses, actor IDs, positions, quotas, selected slots, stated conflicts, and displayed count totals must match the underlying records. A route transition MUST NOT impersonate a workflow mutation or advance a business state without a recorded action. Re-evaluate dependent fixtures and tests whenever shared dates, names or counts change.

## Article III — source-of-truth specification and traceability

1. **Every module M00–M25 MUST have a separate specification** at `specs/NNN-mXX-short-name/`. M25 is explicitly optional and cannot block baseline completion. Do NOT merge specs merely because the team has two members.
2. Each module `spec.md` MUST state: business problem, actor, **typed inputs/outputs**, upstream/downstream dependencies, ownership boundary, state transitions, C/F/R/S mappings, Given/When/Then **positive and negative** acceptance scenarios, role visibility, non-goals, measurable DoD, unresolved decisions.
3. Each module `plan.md` MUST describe: component/routes; domain entities; services/ports; SQL/repository/migration/transaction needs; API resource and DTOs; test layers; mock/fixtures; risk and rollback. `tasks.md` MUST carry small executable tasks with owner, reviewer, dependencies, RED/GREEN evidence, files and PR/commit references.
4. `research.md` records genuine unresolved tradeoffs and their sources; `data-model.md` is required when schema changes; `checklists/requirements.md` covers functional, security, test, responsive, documentation and evidence acceptance. A module API contract MUST **link** to `docs/api/`, not fork a contradictory copy.
5. Cross-module communication MUST use reviewed DTOs, ports, fixtures and resource contracts. A service MUST NOT import another module's HTTP controller. Freeze shared names/IDs/error shapes only after review; expand via contract-change PR.
6. Maintain `docs/rubric-traceability.md` (or an equivalently complete traceability file) mapping each C1–C11, F1–F11, R1–R8 and S1–S5 to module, spec, API resource, React route, mock fixture, Go handler/service, PostgreSQL migration, test, PR/commit, CI run and demo evidence. **No evidence = not proven.**
7. Agents MUST NOT invent product-owner decisions, teacher waivers, testing results, screenshots, commit SHAs, or missing requirements. If a source leaves a material decision open, state the assumption `[DECISION REQUIRED]`, write a clarification/ADR, and keep all non-conflicting work moving.

**Required Spec Kit sequence per module:**

```text
Read constitution + master plan + relevant rubric/brief + existing specs
  -> SPECIFY (spec.md / Given–When–Then) -> human/reviewer acceptance
  -> CLARIFY / ADR (only unresolved questions)
  -> PLAN (architecture/DTO/SQL/tests)
  -> TASKS (owner, dependency, RED/GREEN, evidence)
  -> CONTRACT COMMIT (before consumers)
  -> PA3: FAILING contract/mock/client behavior test (RED) -> NODE MOCK + REACT (GREEN)
          -> browser checks / regression tests
  -> PA4: FAILING HTTP/DB test (RED) -> GO IMPLEMENTATION (GREEN)
  -> INTEGRATE against REAL API -> CI -> peer review -> merge
  -> AI-LOG / traceability / actual evidence -> milestone release
```

If Spec Kit commands such as `/speckit.specify`, `/speckit.plan`, `/speckit.tasks`, or `/speckit.implement` are installed, agents MAY use them; otherwise create the same checked artifacts manually. **Never assert that a skill or slash command exists merely because its directory is mentioned.**

## Article IV — contract-first API and PA#3 mock

**The published contract is `docs/api/`.** Before implementing any client/mock/Go consumer, the owning developer MUST commit a reviewed endpoint contract. `docs/api/README.md` MUST define `/api`, `Authorization: Bearer <token>`, common error envelope, HTTP statuses, a complete endpoint-to-file/role matrix, and example replay conventions. Each ordered resource file MUST define endpoint method/path, role and ownership, path/query/body fields with types and limits, success shape, **all applicable** 400/401/403/404/409/413 errors, and real fenced `http` request/response examples (multipart MAY use `sh` curl). Every resource file MUST finish with `## Changes`.

**Proposed single API error envelope** (MUST be adopted consistently in contract, mock, Go, client and tests; any change requires a contract-first amendment):

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Please correct the highlighted fields.",
    "fields": { "closesAt": "Closing date precedes opening date." },
    "details": {}
  }
}
```

`409 DUPLICATE_APPLICATION` MUST expose the existing application ID in a documented `details` field; `409` schedule confirmation MUST name blocked application IDs and reasons; status/field names MUST be stable. Never leak stack traces, internal SQL or private screening notes in an error. Prefer 400 for field validation, 401 for missing/invalid auth, 403 for forbidden role, 404 for unknown/hidden item, 409 for state conflict/duplicate, 413 (or contract-defined 400) for oversized uploads.

**Mandatory PA#3 mock:** `node mock/server.mjs` uses only Node built-ins, starts at `PORT` default **3001**, loads `mock/data/`, stores mutations **in memory**, resets on restart, logs `METHOD PATH STATUS`, signs in documented demo accounts and issues deterministic tokens accepted across restarts. It MUST answer every contract example. `MOCK_MODE` behaviors are part of the interface:

| Mode | Required behavior |
|---|---|
| `normal` | Contract-correct behavior with approximately 150 ms delay. |
| `slow` | Approximately 2-second delay to exercise visible loading states. |
| `error` | Every request except login returns HTTP 500 with the common error schema. |
| `empty` | **Every array** in a response, including nested arrays, is `[]`; singular resources still return their object. |

The mock MAY use fixed scheduling fixtures; it MUST provide genuine testable Proposed, Unassigned and Conflict states, refused confirmation and confirmed read-only state. Seed mock data MUST tell the same Student A/A01/A02 story as the brief and have internally consistent dates.

**Proxy invariant:** both `client/vite.config.*` `server.proxy` and `preview.proxy` MUST forward `/api` to `http://localhost:3001`. **All** React API calls MUST use relative `/api/...`, never hardcoded host/port or a direct DB call. PA#4 swaps the real Go server onto the **same port and HTTP contract** without rewriting existing frontend endpoints. A changed contract requires `## Changes` with date, what changed and why, and its commit MUST precede code using the new shape.

**Replay semantics:** PA#3 contract examples run in resource-file alphabetical order on one new mock; arrange prefixes if order matters. PA#4 can start from a **fresh grading seed for each resource file and each R/S check**, so a file's HTTP examples MUST build their own prerequisites where needed. Never depend on an action performed by a different resource file during grading.

## Article V — frontend usability, routing and data integrity

- Production uses **one React Router `HashRouter`**. All navigation uses router links or correct form submits; browser Back works; unknown routes show 404. Direct-open and reload of every documented route MUST work from the built `client/dist/`, not just during dev. A move to BrowserRouter requires an approved migration rationale, server fallback and deep-link tests.
- Authentication state (user, JWT, expiry handling) lives in **one context** accessed via hooks. Protected routes redirect to sign-in with a safe return-to path; sign-in returns to that path; sign-out clears all auth state. Cross-role routes are blocked in UI **and on Go API**. A 401 from Go clears/invalidates the session and explains sign-in is needed.
- No main-flow business data may be hardcoded in a component (not campaigns, applicants, slots, rooms, counters, statuses, or schedules). Labels/placeholders may be static. Data screens MUST render discernible **loading, error with Retry, empty, and success** states; retries MUST not require page reload or create request storms.
- UI mutations MUST update from authoritative API responses or refetch. Distinguish pending/error/success states and prevent double submission. Review filters persist when the drawer closes; statistics match the returned records; data for A01 MUST never overwrite A02.
- Forms MUST have explicit semantic labels; validate client-side for usability, but the Go service repeats **all** server validations. Field errors from Go MUST be displayed beside the appropriate controls; 409 duplicate application opens the existing application without discarding entered data; 409 locked state does not show a success toast.
- Tailwind follows one spacing/type/contrast system; body text **>=16px**, normal text/buttons contrast >=4.5:1, independent tap targets >=44px; mobile-first at **360, 768, 1280px**, no horizontal clipping or hidden overflow. Tables MAY scroll inside dedicated wrappers; review drawer and list both remain readable.
- Render valid semantic HTML: landmarks, one logical `<h1>` per screen, sensible heading levels, `<button>` for actions, links for navigation, associated `<label>` for inputs, meaningful `alt` for images, keyboard operability and visible focus. **Zero W3C HTML errors** on checked main screens. Do not mask layout failures with global `overflow-x: hidden`.
- Tests for each feature MUST cover user-visible actions, role navigation, one error/retry/empty case, and form failure where applicable. Prefer React Testing Library queries by **role and accessible name** rather than brittle class selectors; Vitest tests MUST be real assertions, not snapshots alone.
- Preserve the original three-screen user journey **Create Recruitment Campaign → Application Review → Interview Scheduling** within the expanded C1–C11 navigation. These are related views of **one campaign**; moving between them MUST NOT by itself invent a submission, approval or interview. After any change to fixture data, rerun consistency checks for titles, statuses, dates, identities, row totals and actual interval overlaps. This rule survives PA#2, while PA#2's filesystem navigation requirements do not apply to PA3 routing.

## Article VI — domain invariants: R1–R8 are server laws

**Every R rule MUST be enforced by a Go service and verified through direct HTTP calls to the fully wired Chi router with a real PostgreSQL database; hiding a button is insufficient.**

| ID | Non-negotiable invariant and observable refusal |
|---|---|
| **R1** | Publish only a complete campaign with required information, coherent opening/closing dates and positive position quotas; invalid publication returns **400 field-level errors**, retains Draft and writes no partial publish. |
| **R2** | Submit only during an open campaign with authentic PDF CV <= **5 × 1024 × 1024 bytes**, statement <=300 words, valid student information and availability from that campaign's club slots; invalid request stores **neither application nor file**. |
| **R3** | Database and service enforce UNIQUE `(campaign_id, position_id, applicant_id)`; duplicate returns **409 plus existing application ID**; another position for the same student/campaign is allowed. |
| **R4** | Screening/note changes target **application ID**, not applicant ID; acting on A01 cannot alter A02 or move its private note. |
| **R5** | Schedule only shortlisted applications using the first available valid combination; interviewer qualified for the position; both participants available; room unoccupied; duration consistently **15, 20 or 30 minutes**; unschedulable items remain **Unassigned with specific reason**, not rejected. |
| **R6** | Revalidate **all affected assignments** after every draft edit. Overlap predicate: `a.start < b.end && b.start < a.end` for same applicant **OR** interviewer **OR** room. Both overlapping entries become **Conflict** and name their counterparts; touching boundaries alone are not conflict. |
| **R7** | Confirm only after applications close, every application receives a screening decision, every shortlisted application has valid assignment, and no Unassigned/Conflict remains. Otherwise **409 with blockers**. Confirmation atomically freezes campaign config, application/screening edits and schedule edits; subsequent forbidden writes return 409, while post-confirm assessment/result/notification resources remain usable. |
| **R8** | Only assigned interviewer submits **exactly one** assessment after confirmation; Executive records per-application Pass/Fail and publishes; applicant sees only own **published** result and matching in-app notification. Duplicate/wrong-user/before-confirm attempts do not persist. |

**State vocabulary (do not conflate):** campaign `DRAFT -> PUBLISHED -> CLOSED`; screening `SUBMITTED -> SHORTLISTED | REJECTED`; draft assignment `PROPOSED | UNASSIGNED | CONFLICT`; schedule `DRAFT -> CONFIRMED`; final decision `PASS | FAIL`, not visible until publication. A `SHORTLISTED` applicant has passed CV review, **not** the final interview and not necessarily received a confirmed slot.

**Time model:** One time zone and internally consistent ISO-8601 instants in API/data; record the convention in `docs/api/`. The `APP_TODAY` test clock MAY freeze campaign status for repeatability and MUST be documented if used. One interview date per campaign; compare half-open intervals `[start,end)`. An explicit close endpoint is a `[DECISION REQUIRED]` contract/PO decision, not an undocumented shortcut.

**Transactions and data constraints:** publication/state transitions, submit+CV metadata+slots, screening decisions, schedule confirmation, assessment uniqueness and result+notification publication MUST be transactionally coherent. Use DB foreign keys/unique indexes/checks as backstops; guard concurrent requests with DB constraints and row locks where necessary. Filesystem and DB cannot share a transaction: on DB/file failure, rollback DB and clean temporary files. Never regenerate confirmed schedules or mutate confirmed campaign/screening/application configuration.

## Article VII — security flaws S1–S5: mandatory defenses

| ID | Required control and negative proof |
|---|---|
| **S1 SQL injection** | All SQL data values bound with pgx placeholders; allowlist every dynamic sort/filter column. Injection strings in login/search/sort/filter MUST NOT bypass filters, destroy data or cause a 500. Never interpolate request-derived values into SQL syntax. |
| **S2 Secrets** | No real secret/password/database credential in tracked files **or any branch history**. `JWT_SECRET` required at startup, with a clear nonzero exit when absent; **no fallback secret**. `.env.example` contains names/placeholders only; `.env` and uploads excluded. Scan actual history before release. |
| **S3 CORS** | Same-origin Vite proxy requires no permissive CORS. No `Access-Control-Allow-Origin: *` or reflection of attacker Origin; if CORS is truly needed, allow only `CORS_ORIGIN` explicitly configured. |
| **S4 Auth/ownership/private data** | Validate JWT signature/algorithm/expiry; use requester identity trusted by server. Applicant sees own applications/results/CVs only; Interviewer sees only assigned interviews/CVs and may assess only those; Executive-only mutation and private screening notes. `studentB` and `int-comms` cannot fetch A01 or A01 CV; anonymous CV returns 401. Screening note MUST NEVER appear in Applicant/Interviewer response, including nested objects, exports, notifications or errors. |
| **S5 Upload safety** | Enforce exact 5 MiB byte limit and `%PDF-` magic header, not extension/MIME alone; reject oversized or HTML-spoofed files without storage; ignore hostile original paths, create server-side random storage keys **inside `UPLOAD_DIR`** outside source tree, serve only to authorized caller with `Content-Type: application/pdf`, never as HTML. |

Use `golang.org/x/crypto/bcrypt` (or an explicitly approved secure equivalent) to hash demo-account passwords; JWT signing/verification must reject invalid, tampered, expired and wrong-alg tokens; set a documented short token expiration (policy target <=24 hours). Never expose authentication tokens, CV bytes or private personal information to an AI prompt, debug log, CI artifact or seeded fixture. Demo data MUST be fictitious.

**Error handling:** a centralized response writer maps typed errors to the single contract envelope, with no panic/stack details to callers. Recovery middleware MUST NOT make failed business requests appear successful. Logging uses minimal non-sensitive metadata (`method`, route/path, status, request ID); no raw CV content, passwords, JWTs, private notes, or unredacted application data.

## Article VIII — PostgreSQL schema, migrations, and repeatable data

- PostgreSQL 17 is the only persistent store. The driver is **pgx/v5**, via `pgxpool` and explicit SQL. No Prisma, GORM, Ent, SQLBoiler or other ORM. No DB access in React, Go controllers or domain services.
- Define versioned migrations for `users`, `campaigns`, `departments`, `positions`, `interviewer_positions`, `club_slots`, `interviewer_slots`, `rooms`, `applications`, `application_slots`, `cv_files`, `screening_notes`, `schedules`, `schedule_assignments`, `assessments`, `results`, and `notifications` as needed by actual specs. No schema changes outside a migration and reviewed ADR/PR.
- DB invariants MUST include application uniqueness, one CV per application, at most one schedule assignment per application per schedule, one assessment per assignment, one result per application, correct foreign keys and status constraints. Avoid a duplicate `interviews` table when confirmed schedule assignments already represent interviews.
- Runtime reads `DATABASE_URL`, `PORT`, `JWT_SECRET`, `UPLOAD_DIR`, and documented optional `APP_TODAY`/`CORS_ORIGIN`. No cloud DB dependency; no committed DB file/dump or uploaded CV. `.env.example` MUST describe every variable, not contain real credentials.
- **Official grading seed** MUST create the same entire deterministic state from empty DB and when run again: `exec`, `studentA` (A01 Content and A02 Communications), `studentB` with another application, `int-content`, `int-comms`, roles, coherent campaign, positions, slots, room catalogue and a private A01 screening note. The note text MUST be documented in `BACKEND.md`, using fictitious content. Seed must not rely on external network.
- **PA#6 demo seed** is a separate intentional profile/database: same principal accounts/configuration but A01/A02 are created **through the UI/API during the demo**. This profile MUST NEVER replace the default grading seed or make official seed checks fail.
- **Tests** MUST start from an **empty PostgreSQL database**, create their own schema/fixtures or migrations, isolate test cases, and not require a previous grading/demo seed. The normal seed command MUST NOT destructively reset live/production data; resets require explicit nonproduction context and a human gate.
- Every query sort key/filter is allowlisted. Use transactions for multi-resource invariants. Pool size, DB connection lifecycle, and query timeout SHOULD be modest enough for the official one-CPU/one-GB container.

## Article IX — strict TDD: RED -> GREEN -> REFACTOR

**TDD and specification are two independent required gates:** every significant behavior starts with a reviewed spec/acceptance scenario, and its implementation begins with a test that **fails for the intended behavior**. Tests are part of the design, not retrospective proof.

1. **SPEC/CONTRACT FIRST:** cite the M-ID and C/F/R/S identifiers. For HTTP consumers, merge the contract before writing calls. Define happy path, negative path, ownership, state invariants and persistence checks.
2. **RED:** write the smallest meaningful failing test **before** implementing that behavior. Run it. Confirm it fails for the intended missing behavior, not import/configuration/setup failure. Keep the test unchanged and commit it in a genuine RED commit; preserve real command output/CI history when available.
3. **GREEN:** implement minimum correct behavior in the appropriate layer; run the previously failing test and relevant regression suite; commit implementation in a **later real commit**. Do not relax an assertion, delete a failure case, replace real DB with fake, or use `t.Skip` to force green.
4. **REFACTOR:** remove duplication/clarify naming without behavior changes; rerun the full relevant suite. Add tests for discovered edge cases **before** fixing those edge cases.
5. **REGRESSION/EVIDENCE:** run module, integration and contract tests; update `tasks.md` and traceability with exact test names, real commit SHAs and outcomes. No claim of RED/GREEN history is permitted without genuine commits/output.

**Test pyramid:**

- **Domain unit:** deterministic state/overlap/word-count/authorization helpers and service decisions with isolated ports; can use Go `testing`, Testify `assert`/`require` and test doubles.
- **Backend HTTP integration (mandatory for grading):** `httptest.NewServer` with the **actual Chi router, real auth/validation/middleware/controller/service/pgx repositories and PostgreSQL 17**. Send network HTTP using `http.Client`; do not directly invoke a handler or use test-only fake routes to claim API compliance. Each R1–R8 and S1–S5 MUST have at least one named HTTP test/subtest, with names starting with their ID (e.g. `TestR6_...`, `t.Run("R6 applicant overlap marks both rows", ...)`). No `t.Skip`, `SkipNow`, `.skip`, `.only`, or empty assertions.
- **Positive controls:** each unauthorized 403/404 test MUST also demonstrate a valid authorized request succeeds against the same real endpoint. Each mutation negative case MUST assert unchanged DB/HTTP state, not just status. Include duplicate/concurrent cases and both A01/A02 where relevant.
- **Contract integration:** replay every documented example (status and JSON field names) on mock and real backend. Test error shapes, request validation, file upload, correct role data projection and seed-independent preconditions.
- **Frontend behavior:** Vitest + React Testing Library verify route guard, return-to-route, state fetch, loading/Retry/empty, form field errors, applicant A01/A02 independence and mutation without full reload. Browser checks still required for responsive/W3C.
- **End-to-end and demo:** run C1–C11 against **real Go + PostgreSQL**, restart Go **without reseeding**, reload browser, and verify persisted records and proper 401/403/409 rejection.

**Time/resource envelope:** offline Go tests MUST finish within **5 minutes** (`go test -p 1 -count=1 -timeout 4m ./...` leaves allowance); API must be ready within **30 seconds** of start with **1 CPU, 1 GB RAM, 256 processes**, next to `postgres:17`. This is a real engineering acceptance criterion, not optional optimization.

## Article X — CI, reproducibility and the agent harness

**Every merge MUST satisfy actual, documented, executable gates.** Required eventual command interface (implement matching package scripts before first use; do not report a non-existent script as passing):

| Gate | Exact intended command | Expected property |
|---|---|---|
| Go formatting | `test -z "$(gofmt -l server)"` (Bash/Linux) | Fails for unformatted Go. |
| Go static analysis | `cd server && go vet ./...` | Fails on vet violations. |
| Go HTTP tests | `cd server && go test -p 1 -count=1 -timeout 4m ./...` | Real PostgreSQL, empty DB, all R/S HTTP coverage. |
| Go compile | `cd server && go build ./cmd/api ./cmd/seed` | Build all required entry points. |
| Frontend format | `cd client && npm run format:check` | Prettier check, not autoformat/always-success. |
| Frontend lint | `cd client && npm run lint` | ESLint actual exit code. |
| Frontend tests | `cd client && npm test -- --run` | Vitest CI run, no watch mode. |
| Frontend distribution | `cd client && npm run build` | Produces fresh `client/dist/`. |
| Mock verification | `node scripts/check-mock-contract.mjs` | **Only after** this checked script is implemented; exercises contract/modes. |

CI MUST run the same available commands on **push and pull requests**. No `continue-on-error: true`, `|| true`, skipped test, disabled lint rule, weakened assertions or fabricated green results. Any justified gate adjustment needs a reviewed, dated explanation in `HARNESS.md`/commit/AI-LOG; otherwise it is prohibited.

**Go offline Docker contract:** `server/Dockerfile` MUST use a real, pinned official `golang:<version>-bookworm` image compatible with `server/go.mod`; **not** `latest`. Docker **build** MAY download all production/test modules and compile API/seed. The **final image used for grading** MUST retain the Go compiler and test module cache, and work with `GOPROXY=off`, `GOSUMDB=off`, `GOTOOLCHAIN=local`, no external DNS/network. Use one image for test/seed/start. The exact three alternatives to the rubric's npm commands MUST be in `BACKEND.md` and verified **inside that image**:

```sh
# Working directory: /app, inside the prepared grading image
# TEST (empty PostgreSQL database; tests create all state)
go test -p 1 -count=1 -timeout 4m ./...
# SEED (deterministic grading data; repeatable)
/usr/local/bin/clubflow-seed
# START (bind 0.0.0.0:$PORT)
/usr/local/bin/clubflow-api
```

The Go backend MUST expose `/api` on `PORT` (default/local usually 3001); no cloud services. `JWT_SECRET` missing causes startup failure, never a default key. CI SHOULD smoke-test the same image with a private Docker network, Postgres17, one CPU and one GB. `BACKEND.md`, `server/Dockerfile`, workflow and observed commands MUST agree exactly.

**Harness evidence is ongoing work:** formatter, linter and tests each need a recorded genuine red/fix/green incident when one occurs. Track actual CI run URLs/commit IDs. `HARNESS.md` explains gate commands, tool, where they run, when introduced, real red examples, rules-file timeline, human gates and at least three **real** assistant incidents across at least two milestones (at least one automated detector), or honestly reports missing evidence. `checks/gates-final.txt` contains output **captured** from a fresh checkout of the final commit; `checks/ci-runs.png` must be a **genuine screenshot**, never generated or altered to imply historical runs.

## Article XI — two-member parallel implementation and PR governance

**Module ownership from the master plan** (an owner implements; the other reviews; both must understand the whole application):

| Owner A | Owner B | Shared/conditional |
|---|---|---|
| M00 app shell/router; M02 auth; M03 campaign; M04 departments; M05 positions; M10 application submission; M11 CV access; M12 my applications; M13 review list/statistics; M14 review drawer/notes; M15 screening; M24 CSV export. | M01 API transport; M06 public campaign; M07 interviewer assignment; M08 slots/duration; M09 rooms; M16 scheduler; M17 conflict validator; M18 schedule editor; M19 confirmation; M20 assigned interviews; M21 assessment; M22 results; M23 notifications. | M25 optional ICS: A + B; shared contracts/error schema/DB ports/AGENTS/CI require explicit cross-review. |

Both developers MAY work concurrently with signed-off interfaces and fixtures, regardless of whether an upstream feature is complete. Shared high-contention files (`docs/api/README.md`, shared errors/DTOs, migrations, `server/internal/app` wiring, `.github/workflows/`, `AGENTS.md`, this constitution) follow a **single-writer + peer approval** rule. No domain-specific code should require direct imports from another module's controller.

**Branch/PR rule:** one meaningful feature/module change per PR; for PA3, branch from reviewed green staging and target staging through a peer-reviewed PR with passing CI; commits reflect actual sequence (`spec`, `contract`, `test RED`, `implementation GREEN`, `docs/evidence`, harness changes separate). Each PR MUST state module and linked C/F/R/S, interface changes, API/DB impact, tests and commands with results, security/ownership implications, what the agent changed/rejected, rollback considerations, and a review checklist. Other teammate reviews source **and tests**, validates major failure cases, and approves before merge; author owns and understands their commits. Never rewrite or split history afterward to fake chronology. Document real merge and CI evidence.

**Human-only gates:** instructor exception/source verification; product-owner scope decisions; destructive migration/DB reset; final API contract/significant schema change; protected-branch merge; production uploads of real CVs; live confirmed schedule or published result affecting real people; optional feature scope; tag `final` and final submission; any code neither member can yet explain. AI agents MAY propose changes but MUST NOT perform these operations without explicit contemporaneous human approval, and MUST NOT impersonate an approver.

## Article XII — exact milestones and exit conditions

| Milestone | Required exit gate | Evidence that must be real |
|---|---|---|
| **PA#2 (preserved baseline)** | Three linked, static executive screens with `index.html` entry; no implicit data mutation; responsive, JavaScript-off readable, semantic and W3C-valid, with one campaign/timeline. Preserve existing artifacts and history; **do not retroactively rewrite** completion. | `PROTOTYPE.md`, `docs/pa1/`, screenshot evidence for the three pages × 360/768/1280, per-page W3C results under `checks/`, prior `brief.md`/`AI-LOG.md`/commits **when they genuinely exist**. |
| **PA#3 React + mock** | All C1–C11 reachable by roles; contract **before** consumers; Node-only mock four modes; responsive/semantic/data states; built `client/dist/`. | `docs/api/`, `mock/`, `client/`, `FRONTEND.md` sections, `brief.md` actual prompts, `AI-LOG.md` `## PA#3`, evidence-based `SELF_ASSESSMENT_REPORT.md`; real `client/dist/`. |
| **PA#4 real Go** | Go Chi+pgx real API replaces mock without frontend URL changes; PostgreSQL seed, JWT/RBAC, R1–R8, S1–S5, HTTP Testify suite, offline Docker grading contract; all C1–C11 on real API. | `server/` including pinned Dockerfile, migrations, tests, `.env.example`; `BACKEND.md` Test/Seed/Start + R/S evidence; maintained `docs/api/`, `client/dist/`, `brief.md`, `AI-LOG.md` `## PA#4`, honest self-assessment, authentic Go waiver record. |
| **PA#5 final harness dossier** | Reproduce formatter/lint/tests/CI from fresh checkout; final build tagged **`final`**; documented real harness history and human gates. | `HARNESS.md`, unchanged chronological root `AI-LOG.md`, short current `AGENTS.md`, `checks/gates-final.txt`, genuine `checks/ci-runs.png`, CI/configs, honest self-assessment. |
| **PA#6 live demo/oral** | Demo **the exact PA#5 `final` commit** offline; all F1–F11; persistent real DB; two API-level failure checks and one role/ownership check; both members explain team/AI code. | <=3 English slides as PDF, <=4-min flow recording or allowed link, two laptops matching SHA, local Postgres17+Go+frontend, clean source tree, role windows; no new feature claims. |

**PA#2 historical delivery invariants (not imposed on the React runtime):** The original prototype must link three standalone executive pages in the sequence **Create Recruitment Campaign → Application Review → Interview Scheduling**, starting at `index.html`. Because PA#2 was assessed as a **static HTML/CSS prototype**, the actual PA#2 pages must remain readable with JavaScript disabled, use relative `*.html` navigation for file-open testing, and load a stylesheet as CSS (not Tailwind's JavaScript CDN compiler). At each width (360, 768, 1280 CSS px), verify no clipping or horizontal document scroll; use real semantic links/buttons, associated input labels, accessible heading structure, one meaningful page title and zero W3C errors. Record **real** browser screenshots and per-page validator results in `screenshots/` and `checks/`. The earlier constitution allowed “static HTML or React” for PA#2; that wording MUST NOT supersede the PA#2-specific **static** rubric. The `index.html` entry-page rule for PA#2 does **not** require PA#3 to use file-to-file relative HTML links: PA#3+ uses React Router and a Vite `client/index.html` app entry with correct browser history fallback. When `REQUIREMENT.md` exists as a legacy local requirement summary, keep it as provenance but do not treat it as superior to an official rubric or the project brief.

**Rubric-based release rules:** in every PA#3–PA#5 submission keep the repository folder **including hidden `.git/`**, include `client/dist/`, exclude `node_modules/`, all `.env` and uploaded CV files. Do not use `git archive` or GitHub's Download ZIP as the final artifact if `.git` is missing. ZIP naming for two students follows ascending IDs and the **actually justified** self-assessment total. `SELF_ASSESSMENT_REPORT.md` MUST contain one evidence-backed line per criterion; claim no point without proof. Official dates and detailed rubric scoring are in their individual PDFs and override an older summary.

**Oral preparedness:** each team member MUST be able to explain WHAT a line/service/query does, WHY it is designed this way, HOW it was tested, and WHAT breaks when it changes—for their own commits, teammate's commits and AI-written code. Practice with R3/R6/R7, S1/S4/S5, SQL schema, Chi middleware, pgx transactions, frontend routing, CI and actual AI-LOG incidents. A working AI-generated solution that nobody can explain is not “done.”

## Article XIII — documentation, evidence, transparency and agent conduct

**One continuing root `AI-LOG.md`** MUST retain previous entries verbatim and add ordered milestone headings (`## PA#3`, `## PA#4`, `## PA#5`, etc.). Each significant work item records actual date, actor, tool/agent, given request, accepted changes, **Changed**, **Rejected**, how errors were detected, checked commands/results and matching commits/PRs. If an old entry needs correction, **append a dated correction**, do not rewrite historical evidence. Non-AI work may say `Tool: none`.

Maintain `brief.md` as the **real prompt/instructions supplied at that milestone**, not a later invented summary. `FRONTEND.md`, `BACKEND.md`, `HARNESS.md`, API contracts, specs and self-assessments in English. Evidence must link precise files/test names, actual CI runs and Git SHAs. For product-owner decisions include the genuine publicly posted URL and meaning; when unavailable mark `UNRESOLVED` and avoid fictional citations. `docs/decisions/ADR-0001-approved-go-backend.md` must accurately identify the real origin of Go approval; don't fabricate emails/screenshots.

**Agents MUST NEVER:**

1. Commit `.env`, tokens/passwords, a real student's CV/data, unredacted private notes, or runtime uploads.
2. Change tests, assertions, CI rules, contract or schema **solely** to turn a failing gate green; skip tests or hide logs.
3. Write SQL from concatenated/interpolated user input, introduce an ORM, bypass repository/service boundaries, or take authorization/identity from client-controlled claims.
4. Leak screening notes to Applicants/Interviewers, allow cross-user CV/assessment access, or mark a real conflict resolved without revalidation.
5. Hardcode primary business data into React; fetch directly from DB; use a remote network dependency for the required offline build; use the PA#3 mock as the final API.
6. Invent rubrics, scope approvals, commits, RED tests, test success, gate failures, CI runs, screenshots, links, teacher permissions, or dates.
7. Wipe migrations/data, force-push shared history, merge protected branches, publish final decisions, create a final tag, or submit on behalf of the team without the required human gate.
8. Describe unimplemented work as complete or silently drop a mandatory C/F/R/S requirement to save time.

On every task, an agent MUST: (a) identify source authority and module, (b) read this constitution and relevant existing docs, (c) list impacted specs/contracts/tests, (d) write a failing acceptance test where behavior changes, (e) implement only approved scope, (f) run available gates and disclose any that could not run, (g) update traceability/AI-LOG honestly, and (h) request teammate approval for shared/irreversible changes. If a task exceeds its available context, complete a **truthful limited scope** and enumerate the remaining work without invented proof.

## Article XIV — governance and amendments

**Ratification:** Both team members MUST review and approve this merged constitution; record the approving real Git commit and date. **Status: PROPOSED / NOT YET RATIFIED by this document.** The earlier PA#2 constitution says `Ratified: TODO(RATIFICATION_DATE)`; therefore the original ratification date is **unknown until verified**. Its recorded `Last Amended: 2026-11-09` MUST be preserved as reported historical metadata only, not silently reused as today's ratification or amendment date. A bot or agent cannot ratify either version.

**Amendment process:**

1. Open an ADR/PR citing the affected article, reason (rubric change, lecturer/PO decision, incident, dependency break), and evidence/source.
2. Run a consistency impact assessment over all affected module specs, `docs/api/`, mock, Go, React, tests, CI, `AGENTS.md`, milestone reports and traceability; update them in the same reviewed change set or linked ordered PRs.
3. Obtain **both developers' approval**. A change affecting a lecturer requirement/waiver or a product-owner scope question MUST also be backed by the appropriate external decision before becoming policy.
4. Update version/date, commit with a meaningful message, and add one truthful entry in the `HARNESS.md` rules timeline and `AI-LOG.md` when relevant. Do not backdate a policy or rewrite prior versions/history.
5. Re-run applicable gates and document actual results; no amendment can silently downgrade the baseline C/F/R/S acceptance, security checks, or grading obligations.

**Semantic versioning:** MAJOR for a changed non-negotiable principle/authority or approved stack architecture; MINOR for new required policy with backwards-compatible principles; PATCH for clarification, typo, or precise command correction. Milestone-specific additions MUST NOT silently erase rules from earlier milestones.

**Constitution compliance gate for every PR/spec:**

- [ ] Identified module, actor, C/F/R/S requirement, and authoritative source.
- [ ] Spec and relevant acceptance scenarios were reviewed before implementation.
- [ ] Contract is the source of truth; changes were committed before consumers.
- [ ] Genuine test-first RED/GREEN progression recorded when behavior was added/changed.
- [ ] Chi/pgx/Go layers and PostgreSQL constraints respected; direct HTTP and ownership tests pass.
- [ ] React router/API/data states/accessibility/responsive checks pass where applicable.
- [ ] Security/secret/CV protections, deterministic seed and offline constraints hold.
- [ ] CI and local gate results are real; no tests/gates artificially weakened.
- [ ] Evidence/AI-LOG/traceability updated with exact existing files, commits and tests.
- [ ] Peer review and applicable human gates completed; no unapproved out-of-scope feature.

**Definition of Done:** A module is Done **only** when its spec/contract (if applicable), test-first implementation, appropriate mock/client/Go/DB behavior, negative/security cases, checks, review and real evidence all exist and pass. A milestone is Done **only** when its own rubric deliverables and the above requirements are satisfied. A successful frontend render or green unit test by itself does not qualify.

---

## Source register and interpretation notes

- `constitution(1).md` (legacy 2026-11-09 PA#2 constitution supplied by the team): historical five core principles, three-screen prototype order, static accessibility constraints, quality/evidence workflow and ratification metadata. Carried forward only where compatible with subsequent PA rubrics.
- `ClubFlow_FINAL_MASTER_PLAN_UPDATED.md` (updated 2026-11-23): primary decomposition M00–M25, task/PR/CI plan, Go exception assumption, offline Docker grading plan, constraints, evidence and demo paths.
- `ClubFlow-final-project-brief.pdf`: users, product flow, state/availability/room constraints, product-owner decisions, non-goals and “Fix these” defects.
- `PA3-rubric-react-front-end.pdf`: React/Vite, C1–C11, API contract and Node-only mock, four modes, navigation/forms/responsive, deliverables and evidence.
- `PA4-rubric-express-back-end.pdf`: original Express wording, required behavior R1–R8, security flaws S1–S5, seed/auth/upload/test expectations and official scoring. The **Go execution substitution** comes from the master plan's reported lecturer exception, not from this PDF.
- `PA5-rubric-harness-and-ai-dossier.pdf`: short agent rules, honest history, runnable formatter/linter/test gates, CI red→green evidence, human gates, final tag.
- `PA6-rubric-final-demo-and-oral.pdf`: exact final build, 11-feature main flow, backend security/error demonstrations, slide/video limits and individual explanations.
- `Final project — milestones, features and rubrics (24KTPM1).pdf`: schedule/overall summary. If inconsistent with an individual PA rubric, the PA rubric controls.

**New team stack choices in this constitution, not claims from the source documents:** Chi v5 instead of the master plan's `net/http ServeMux`; pgx/v5 retained; Testify added for Go assertion helpers; React Router v7 BrowserRouter in the original proposal, with HashRouter proposed for PA3 under D01; Tailwind chosen as the sole CSS framework; Vitest/React Testing Library chosen for client tests. The team must verify the actual lecturer Go exception covers any required build/test changes, and must preserve existing already-approved PA#3 contract/routes rather than rewriting them merely to match these recommendations.


## Legacy constitution concordance (PA#2 → project-wide)

| Earlier constitution policy | Preserved / updated binding location | Scope after merger |
|---|---|---|
| I. Deliver the Required Three-Screen Flow | Foundational principle 1; Articles II, V and XII | PA#2 had three static executive pages with `index.html` entry; PA#3–PA#6 extend to C1–C11 and must preserve the user journey without false state transitions. |
| II. Preserve Recruitment and Scheduling Integrity | Foundational principle 2; Articles II, VI and VIII | Applies to all real/fixture data, SQL invariants, scheduling and tests. |
| III. Make Decisions and Ownership Clear | Foundational principle 3; Articles VI, VII and XI | Applies per application and is enforced through roles, API authorization, and ownership tests. |
| IV. Build for Accessible, Responsive, Valid Pages | Foundational principle 4; Articles V and XII | Accessibility, responsiveness and validity persist. JavaScript-off/static links/prebuilt CSS file apply only to historic PA#2 pages. |
| V. Keep Scope Honest and Reviewable | Foundational principle 5; Articles II, IX, XII–XIV | Applies to all milestones, assistant output, evidence, self-assessments, and actual Git history. |
| Legacy `REQUIREMENT.md` and ratification TODO | Preamble; Articles XII and XIV | Historical supporting material only; rubric retains precedence; original ratification date awaits evidence. |

**Merge governance note:** This document is a **proposed merged artifact**, not proof that the project's `.specify/memory/constitution.md`, `AGENTS.md`, all specs, code, tests, Git history or milestone submissions have already been updated. After team approval, copy this file to `.specify/memory/constitution.md`, update the actual `AGENTS.md` pointers and relevant specs, run available gates, and record the amendment under the real commit/date. Do not retroactively alter PA#2 evidence or falsely claim historic RED/CI runs.
