# Tasks: Applicant Registration with Email and Google

**Feature**: [Specification](spec.md) · [Plan](plan.md) · [Data model](data-model.md) · [Draft API](contracts/auth-registration.md)

## Format

`[ID] [P?] [Story?] Action with repository-relative file paths`. A `[P]` task may run alongside other work in a different file once its prerequisites are met. A checked task records completed work.

## Phase 1 · Setup and review

- [X] T001 Create `feat/applicant-registration` from the existing Railway deployment checkout and resolve the active feature using `.specify/feature.json` and `specs/030-applicant-registration/plan.md`.
- [X] T002 Generate the ordered Spec Kit execution backlog in `specs/030-applicant-registration/tasks.md` and draft the proposal for review in `docs/decisions/ADR-0002-applicant-registration-scope.md`.
- [X] T003 Record the requester's authorization and explicit pre-implementation peer-review waiver for this branch in `docs/decisions/ADR-0002-applicant-registration-scope.md`. Keep review at the PR stage.
- [X] T004 Review and commit an additive `docs/api/account-registration.md` and index link in `docs/api/README.md` before provider or consumer code. Keep the existing `docs/api/01-auth.md` login and all 44 PA3 examples intact.

## Phase 2 · Shared foundation

- [X] T005 [P] Add failing empty install, populated upgrade, repeated migrate, case-folded email collisions and preserved ownership cases in `server/internal/app/registration_migration_integration_test.go` with the `integration` build tag.
- [X] T006 Make the tests pass with additive, versioned, serialized PostgreSQL upgrades in `server/migrations/002_applicant_registration.sql`, `server/migrations/embed.go` and `server/internal/repo/postgres/migrate.go`. Keep the email key unique by normalized email, allow a null password hash for Google-only users, retain the legacy IDs and never seed a shared database.
- [X] T007 [P] Record RED tests for capabilities, disabled providers and unchanged legacy password login in `server/internal/app/registration_integration_test.go`. Include the three seeded roles and Google-only password denial.
- [X] T008 Add backend feature config and the capabilities response in `server/internal/config/config.go`, `server/internal/app/router.go`, `server/internal/httpapi/handlers.go` and `.env.example`. Default signup methods off and validate the configured public origin.
- [X] T009 Reuse the existing session issuance and credentials paths with a null-safe password lookup in `server/internal/service/service.go` and `server/internal/repo/postgres/store.go`. Run the legacy Go tests and PA3 full replay before progressing.

## Phase 3 · US1 Email signup with verification (MVP)

**Independent test**: With Google disabled, register a fresh mailbox, enter its code in the originating browser, verify one Applicant exists, then sign out and log in with the same email.

- [X] T010 [P] [US1] Write failing PostgreSQL HTTP tests for register, resend and verify in `server/internal/app/email_registration_integration_test.go`. Cover code expiry, five failed attempts, resend invalidation, role rejection, case-folded duplicates, concurrent verification, and unchanged data before successful activation.
- [X] T011 [P] [US1] Write failing form and failure-recovery tests in `client/src/features/pa3/registration.client.test.jsx` for keyboard-accessible labels, disabled capabilities, validation and retry.
- [X] T012 [US1] Implement same-origin registration service, attempt storage and limits in `server/internal/service/email_registration.go` and `server/internal/repo/postgres/registration_store.go`. Validate the password minimum of 15 Unicode code points and maximum of 72 UTF-8 bytes. Use an eight-digit single-use code with a ten-minute lifetime and shared limits across resends. Atomically consume the challenge and create one Applicant.
- [X] T013 [US1] Wire a bounded HTTPS delivery adapter and the reviewed email auth routes in `server/internal/app/router.go` and `server/internal/httpapi/registration.go`. Verify neutral duplicate responses and provider errors without leaking credentials.
- [X] T014 [US1] Implement the registration form and verification step using M01 in `client/src/features/pa3/Registration.jsx` and `client/src/features/pa3/Workspace.jsx`. Reuse the existing session/auth context and run the US1 RED tests to GREEN.

## Phase 4 · US2 Google signup and sign-in

**Independent test**: With email signup disabled, repeat sign-in through a test issuer. Verify the same verified issuer/subject resolves to one Applicant and a colliding existing email gains no session.

- [X] T015 [P] [US2] Write tagged failing Go tests with a local provider fixture in `server/internal/app/google_registration_integration_test.go`. Cover cancellation, invalid/expired/used state and grant, invalid claims and nonce, account collisions, concurrent first-time signup, and the stable Google subject with a changed email.
- [X] T016 [P] [US2] Add failing browser-flow coverage in `client/src/features/pa3/registration.client.test.jsx` for capability-based rendering, redirect completion and retry without credentials in the URL.
- [X] T017 [US2] Implement the reviewed OIDC adapter and PostgreSQL attempt/grant handling in `server/internal/auth/google_oidc.go`, `server/internal/service/google_registration.go`, `server/internal/repo/postgres/registration_store.go` and `server/go.mod`. Validate the provider, audience, expiry, nonce and stable issuer/subject identity. Use browser-bound state and PKCE, separate signup from returning login, and avoid email-based linking.
- [X] T018 [US2] Wire native start, same-origin callback and fixed-path session exchange in `server/internal/httpapi/registration.go` and `client/src/features/pa3/Workspace.jsx`. Make grants single-use with a 60-second expiry. Reuse the application JWT response, without putting credentials in redirects.

## Phase 5 · US3 Resume Apply after signup

**Independent test**: Start both methods from a protected Apply URL. Verify the original campaign and position open. External and Executive targets fall back to Applicant home.

- [X] T019 [P] [US3] Add failing role/return-target tests in `client/src/features/pa3/registration.client.test.jsx` and Go callback tests in `server/internal/app/registration_integration_test.go`.
- [X] T020 [US3] Integrate destination normalization, preservation and role checks in `server/internal/httpapi/registration.go`, `client/src/features/pa3/Workspace.jsx` and `client/src/features/public-campaign/PublicCampaign.jsx`. Verify the existing ordered compatibility routes, role homes and sign-out behavior.

## Final Phase · Verification and rollout evidence

- [X] T021 Run formatting, lint, build, full PA3 replay, client/browser suites and both Go race lanes using `HARNESS.md` and a disposable PostgreSQL 17 database. Review the built `client/dist/` content without staging unrelated generated changes.
- [X] T022 [P] Update `BACKEND.md`, `FRONTEND.md` and `specs/030-applicant-registration/quickstart.md` with confirmed config and test results. Record real approvals, RED/GREEN results and relevant limitations in append-only `AI-LOG.md`.
- [ ] T023 Run the authorized Railway staging smoke from `specs/030-applicant-registration/quickstart.md` with a test Google identity and verified sender when staging credentials are available. Confirm account rows persist through API restarts. Keep production enablement a separate release decision.

## Dependencies and execution order

- T003 and T004 gate runtime changes. Execute the shared foundation before either signup method. Run each story's RED tests before the corresponding provider or consumer code.
- US1 and US2 can be accepted independently once the shared foundation exists. Coordinate edits to shared handlers, the repo implementation and Workspace sequentially. The tagged DB tests and client test files can be drafted independently for each story.
- US3 integrates both routes. Verify the end-to-end journey and non-regression after both story slices pass.

## Implementation strategy and checkpoint

Deliver email signup as an independently testable MVP, then Google and Apply return, all behind default-off capabilities. Do the contract commit before tests/providers and keep real RED/GREEN chronology. The requester-authorized work is implemented on the feature branch. Railway staging validation with real provider credentials remains pending (T023).
