# Implementation Plan: Applicant Registration with Email and Google

- **Planning checkout**: `feat/railway-deployment` · **Proposed implementation branch**: `feat/applicant-registration`
- **Date**: 2027-01-12 · **Spec**: [spec.md](spec.md) · **Status**: Design complete, scope and contract review pending

## Summary

Extend the C2 sign-in entry point with verified email/password signup and Google account signup for Applicants. Return successful users to their existing role-aware ClubFlow session and preserve their intended Apply destination. Deliver email and Google separately, using additive PostgreSQL migrations and independent flags so the current offline seed remains usable. This plan leaves the PA6 release commit as submitted.

## Technical Context

| Area | Design |
| --- | --- |
| Frontend | React 19, Vite 7, React Router 7 HashRouter and local Tailwind. Reuse `AuthContext`, M01 and native labeled forms. Google starts with browser form navigation, then completes through the same-origin API. |
| Backend | Go 1.26, Chi v5, pgx/v5, existing bcrypt and ClubFlow JWT issuance. Propose reviewed versions of `golang.org/x/oauth2` and `github.com/coreos/go-oidc/v3` for Google. Mail uses an HTTPS adapter behind a service interface. |
| Storage | PostgreSQL 17 for owned users, provider identity bindings, verification attempts, session grants and shared rate limits. Migrations remain additive and upgrade existing data without reseeding. |
| Testing | Go unit tests and tagged HTTP/PostgreSQL tests, Vitest/Testing Library, Playwright and PA3 contract replay. Mail capture and a synthetic OIDC issuer keep normal CI offline. |
| Deployment | Vite local proxy and a Railway frontend with Caddy when that deployment branch is included. Go uses the explicit frontend origin and serves the callback through the same `/api` proxy as other requests. |
| Constraints | One club, Applicant-only signup, neutral failures, bounded provider requests, no API or database credential in frontend assets. Measure provider delivery during staging. Each UI remains responsive at 360, 768 and 1280 CSS pixels. |

## Constitution Check

| Gate | Before research | Phase 1 disposition |
| --- | --- | --- |
| Article II scope | Public registration was outside the coursework scope. | **Approval pending.** Draft amendment proposes a post-course branch and keeps university SSO and verification out of scope. Obtain the approvals required by Article XIV before code implementation. [Draft scope decision](#proposed-article-ii-amendment) |
| Specification and API contract | Existing C2 and Apply are protected compatibility paths. | Spec and draft contract complete. Promote and review the canonical API addition before provider or consumer changes. |
| Stack and dependencies | Go/Chi and React are fixed. | Keep the existing stack. Review and approve the proposed Go OIDC dependencies and mail adapter choice before addition. |
| Domain, data and privacy | Role is trusted from the server and application ownership is by user ID. Seed is destructive. | Fix role at Applicant, preserve ownership IDs, require additive migrations, protect credentials and run upgrade and concurrency tests on disposable databases. |
| TDD and evidence | No new behavior in this planning change. | Plan focused RED → GREEN → REFACTOR checks and actual evidence for each slice. Existing release tests remain intact. |

### Proposed Article II amendment

On a post-course branch, allow self-service Applicant registration by verified email/password or Google identity. Preserve the coursework rules and existing role provisioning for Executive and Interviewer. Treat Google as an identity provider for ClubFlow and leave campus verification and domain-based permissions outside scope.

Reasons and authority: user requested a product extension after the final build audit. The existing [constitution amendment process](../../.specify/memory/constitution.md#article-xiv--governance-and-amendments) sets approval and evidence requirements. Review impact on C2 and C5 specs, the API index and login contract, mock state, Go auth, React navigation, tests, CI, documentation and traceability. Record genuine approvals in an ADR or PR. Any change to course scope needs the applicable external approval before it becomes coursework policy.

## Project Structure

### Planning artifacts

- [Specification](spec.md) and [requirements checklist](checklists/requirements.md)
- [Phase 0 research](research.md)
- [Phase 1 data model](data-model.md), [HTTP contract draft](contracts/auth-registration.md) and [verification guide](quickstart.md)

### Implementation impact

| Existing path | Change |
| --- | --- |
| [`server/internal/service/service.go`](../../server/internal/service/service.go) and [`server/internal/auth`](../../server/internal/auth) | Extract one session issuer from Login and reuse it for verified signup and Google exchange. Add registration service, provider and mail adapter wiring without changing existing JWT claims. |
| [`server/internal/repo/postgres/store.go`](../../server/internal/repo/postgres/store.go) and [`server/migrations`](../../server/migrations) | Add auth repository methods and schema upgrade. Extend the current embed and migration runner. Keep repository queries parameterized and preserve legacy lookups. |
| [`server/internal/httpapi/handlers.go`](../../server/internal/httpapi/handlers.go) and [`server/internal/app/router.go`](../../server/internal/app/router.go) | Mount auth routes and add same-origin mutation checks, request bounds and feature configuration. Sanitize provider errors before the shared logger. |
| [`client/src/features/pa3/Workspace.jsx`](../../client/src/features/pa3/Workspace.jsx), [`AuthContext.jsx`](../../client/src/features/pa3/AuthContext.jsx) and [M01](../../client/src/lib/api/request.mjs) | Add signup and Google callback-completion screens. Reuse sign-in completion and role-aware `returnTo` behavior. Keep compatibility routes stable. |
| [Node mock](../../mock/server.mjs), [PA3 replay](../../tests/pa3-mock.test.mjs), [Go HTTP suite](../../server/internal/app/pa4_integration_test.go), [client tests](../../client/src/features/pa3/workflow.client.test.jsx) | Keep default mock capabilities disabled, preserving all numbered examples. Use opt-in synthetic fixtures for new flows. Add dedicated tagged auth acceptance tests against PostgreSQL and browser tests for both journeys. |
| [Current auth docs](../../docs/api/01-auth.md), [API index](../../docs/api/README.md), [backend guide](../../BACKEND.md), [frontend guide](../../FRONTEND.md), [.env.example](../../.env.example) | Publish reviewed additions separately from the replay baseline. Document flags, local runs and deployment with placeholders. Update traceability and append dated evidence. |

## Implementation order and release gates

| Slice | Implement after a failing test | Exit evidence |
| --- | --- | --- |
| **1 · Contract and migration** | Review and commit the contract first. Add migration tests for a fresh Postgres, upgrade with existing accounts and application ownership, repeated startup and conflict preflight. Introduce auth tables and null-safe credential lookup. | Same seeded user and role IDs, existing login/replay unchanged, case-variant duplicates rejected by the DB, no reseed requirement. |
| **2 · Verified email signup** | Add failing cases for role injection, wrong/expired code, resend, duplicate/concurrent verification and successful sign-in after sign-out. Implement email start, resend and verify, backed by the shared session issuer. Add the React registration form and its error states. | One successful account and session, same position restored, invalid requests leave both credentials and application data untouched, neutral response for existing accounts. |
| **3 · Google signup and sign-in** | Test cancellation, incorrect state or nonce, invalid token claims, missing cookie, consumed grants, parallel signup, same identity with changed email and cross-account email collision. Implement the provider adapter and browser flow. | One Google identity per account, no auto-linking, no privileged signup or credentials in redirect URLs. Returning Google users retain access if first-time signup is disabled. |
| **4 · Release verification** | Run all relevant harness gates, upgrade and concurrency checks, and the disabled-provider offline demo. On Railway staging, verify the HTTPS callback, mail delivery, role gates and Apply return with synthetic accounts. | Record local and CI exit codes and staging observations in the log. Use both signup flags off for the initial deployment, then enable each only after its checks pass. |

## Configuration and rollback

Proposed backend variables are `AUTH_EMAIL_SIGNUP_ENABLED`, `AUTH_GOOGLE_ENABLED`, `AUTH_GOOGLE_SIGNUP_ENABLED`, `AUTH_PUBLIC_ORIGIN`, `AUTH_EMAIL_CODE_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and provider credentials such as `REGISTRATION_MAIL_API_KEY` and `REGISTRATION_MAIL_FROM`. Signup flags default off. Inconsistent or incomplete provider configuration disables the affected capability and reports a bounded operator diagnostic. Derive the exact callback from the validated public origin. Do not derive it from incoming host or forwarding headers.

Rollback should disable new registrations first and keep login working for created accounts. Keep the additive schema and deploy a compatible API version when accounts already exist. Keep separate deployment credentials for staging and production. [Validation and rollout procedure](quickstart.md).
