# Feature Specification: M02 — Sign-in and access

**Feature Branch**: `docs/pa3-a-specification`\
**Created**: 2026-11-30\
**Status**: Draft for owner and peer review\
**Input**: PA3 Member A prompt pack, P3 module M02\
**Trace**: C2 · F2 · S4 · rubric 1, 2, 4

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Sign in and return to the intended screen (Priority: P1)

Executive, Applicant and Interviewer demo users enter their own workspaces and can end the session.

**Why this priority** — The graded flow requires role-specific home pages and safe reuse of a protected deep link.

**Independent Test** — Sign in as each demo role, reload, enter a role-mismatched route and sign out.

**Acceptance Scenarios**

1. **A-M02-AC-001** · **Given** the Executive, two distinct Interviewers and two distinct Applicants sign in in their own tabs, **When** each tab reloads and opens its role home, **Then** each tab preserves its own identity and only retrieves that actor's data.
2. **A-M02-AC-002** · **Given** a valid Apply return target, an external target, a wrong-role target and invalid credentials, **When** users attempt sign-in, **Then** only the allowed internal route is restored, other successful sign-ins land at the role home and failed sign-in stays on the form.
3. **A-M02-AC-003** · **Given** a protected screen with earlier data and an in-flight read, **When** the user logs out, the API rejects an invalid token, or an error-mode mock restarts in normal mode with a valid token, **Then** private data disappears on logout or 401 and Retry succeeds for the still-valid session without another login.

### Edge Cases

- A failed data read in error mode must leave a valid session available for Retry.

## Requirements *(mandatory)*

### Functional Requirements

- **A-M02-FR-001** — One AuthProvider and hook MUST share the contract user and token with M01 and restore the same tab's session on reload. Every API call after sign-in MUST include the session Bearer token through M01, including public reads. Anonymous public reads remain allowed. (**A-M02-AC-001**)
- **A-M02-FR-002** — Valid logins MUST return to a known internal route allowed for the role or use that role's home. Invalid input and credentials MUST show associated feedback and create no session. (**A-M02-AC-002**)
- **A-M02-FR-003** — Logout and protected 401 MUST clear the session and private views. Mock error recovery with a valid token MUST allow Retry in the same session. (**A-M02-AC-003**)
- Apply [shared PA3 requirements and Fix these regressions](../PA3-member-A.md#shared-requirements-and-acceptance) wherever relevant.

### Key Entities *(include if feature involves data)*

- Demo account, Bearer token and tab session. The contract role values are `executive`, `applicant`, and `interviewer`.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **A-M02-SC-001** — All five representative accounts reach their own home or authorized return target. No previous-user content flashes after logout or invalidation.

## Assumptions

- **Inputs** — Email and password, optional returnTo, login response `{token,user:{id,name,role}}`, and an existing session in the same tab.
- **Outputs** — A role-specific home or allowed return destination, field or credential errors, and cleared private state on sign-out or invalid token.
- **Dependencies and contract boundary** — Reuse [demo login](../../docs/api/01-auth.md) and [M01 transport](../004-m01-api-transport/spec.md). The login contract is POST `/api/auth/login`. M00 owns route matching. A session lookup endpoint would require a separate contract decision.
- **Scope and acceptance limits** — Demo credentials and mock token behavior are the PA3 scope. Production JWT issuance, expiry policy and university account checks are PA4 or outside scope.
