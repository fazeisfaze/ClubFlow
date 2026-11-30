# Feature Specification: M00 — App shell and routing

**Feature Branch**: `docs/pa3-a-specification`\
**Created**: 2026-11-30\
**Status**: Draft for owner and peer review\
**Input**: PA3 Member A prompt pack, P3 module M00\
**Trace**: C1–C11 · F1–F11 · S4 · rubric 1, 2, 6

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Reach the right screen from a link (Priority: P1)

A visitor or signed-in user can follow the recruitment flow, revisit a deep link and recover from a stale or unknown route.

**Why this priority** — Every graded step depends on navigation in the built app.

**Independent Test** — Open the built app at a protected interview link while signed out. Sign in as its assigned interviewer, then reload and use Back.

**Acceptance Scenarios**

1. **A-M00-AC-001** · **Given** a built app with links to Executive campaign, review and schedule, **When** the Executive follows those links, reloads each view and uses Back, **Then** the correct view and campaign remain visible, with no write triggered by navigation.
2. **A-M00-AC-002** · **Given** a signed-out visitor with an Apply link for one position or an Interviewer deep link, **When** the visitor signs in with the intended role, **Then** the correct destination opens with the original position or assignment ID.
3. **A-M00-AC-003** · **Given** an unknown hash, a valid Executive route opened as Applicant, and a valid Interviewer route before confirmation, **When** each URL is opened directly and on reload, **Then** the app shows 404, access denial and an unavailable-interview explanation respectively.

### Edge Cases

- Malformed or stale IDs and role-mismatched return targets need recoverable screens. A route check cannot grant access to another user's resource.

## Requirements *(mandatory)*

### Functional Requirements

- **A-M00-FR-001** — Use one React Router HashRouter under D01. Navigation links and Back MUST reach the intended screen. The active C1–C11 flow MUST use integrated views. (**A-M00-AC-001**)
- **A-M00-FR-002** — Recognize all documented B routes and the Apply destination. Protected direct entries MUST pass through M02 with the intended route and query intact. (**A-M00-AC-002**)
- **A-M00-FR-003** — Enforce distinct unknown-route, wrong-role and unavailable-resource behavior with only authorized navigation rendered for each role. (**A-M00-AC-003**)
- Apply [shared PA3 requirements and Fix these regressions](../PA3-member-A.md#shared-requirements-and-acceptance) wherever relevant.

### Key Entities *(include if feature involves data)*

- Route, role, return destination and resource ID.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **A-M00-SC-001** — Every documented link has the same destination through app navigation and direct load. Each primary screen has one descriptive h1 and its own browser title.

## Assumptions

- **Inputs** — The requested hash path and query, the session role and the underlying resource prerequisite.
- **Outputs** — The correct screen with its own title and h1, a sign-in redirect, a wrong-role denial, a resource prerequisite message or an explicit 404.
- **Dependencies and contract boundary** — M02 owns the session and validates return targets. B owns the feature views and their resource authorization. The router adds no HTTP operation.
- **Scope and acceptance limits** — The known B links are `/#/public`, `/#/pa3/setup`, `/#/pa3/schedule`, `/#/pa3/interviews`, `/#/pa3/interviews/I01`, `/#/pa3/results`, `/#/pa3/notifications` and `/#/pa3/result/A01`. Preserve `/#/signin` and `/#/apply` with their queries. The existing Executive hashes `/#/campaign`, `/#/applications` and `/#/schedule` enter the integrated flow in that order.
- **P4 proposed campaign context** — Executive links between C3, setup, review and scheduling retain the selected campaign ID. The default aliases still work on the B seed before a new publication. [Q01 review](../_crosscutting/pa3-a/research.md)
