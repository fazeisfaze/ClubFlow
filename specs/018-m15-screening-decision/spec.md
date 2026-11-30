# Feature Specification: M15 — Per-application screening decision

**Feature Branch**: `docs/pa3-a-specification`\
**Created**: 2026-11-30\
**Status**: Draft for owner and peer review\
**Input**: PA3 Member A prompt pack, P3 module M15\
**Trace**: C7–C9 · F7–F9 · R4–R7 · S4 · rubric 1, 4, 5

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Screen one application independently (Priority: P1)

An Executive decides Shortlist Candidate or Reject on the selected application and sees what can proceed to scheduling.

**Why this priority** — One person can receive different screening decisions for different positions.

**Independent Test** — Update A01, read A02, generate a draft and try a decision change after confirmation.

**Acceptance Scenarios**

1. **A-M15-AC-001** · **Given** Student A owns both A01 and A02, **When** the Executive shortlists A01 and rejects A02, **Then** each row independently reflects its own decision and its note is unchanged.
2. **A-M15-AC-002** · **Given** a draft that includes a previously shortlisted A01 and a rejected A06, **When** the Executive changes A01 to Rejected and attempts to confirm the older draft, **Then** A06 never enters the draft, A01 no longer qualifies and the stale snapshot cannot be confirmed.
3. **A-M15-AC-003** · **Given** a confirmed schedule and a wrong-role session, **When** the Executive attempts a locked decision and the other role attempts a decision, **Then** the Executive receives 409, the other caller receives the documented denial and state remains unchanged.

### Edge Cases

- Q02 proposes marking the draft stale and advancing its revision when shortlist membership changes, including removal of the last eligible application. Confirmation rechecks the all-reviewed and eligibility gates. [Q02 review](../_crosscutting/pa3-a/data-model.md#invalidation-and-snapshots)

## Requirements *(mandatory)*

### Functional Requirements

- **A-M15-FR-001** — Shortlist Candidate and Reject MUST target one application ID and update from the response. Other applications with the same Applicant MUST retain their own status and note. (**A-M15-AC-001**)
- **A-M15-FR-002** — Only shortlisted applications MUST be eligible for B schedule generation. A change to eligibility before confirmation MUST follow the reviewed draft invalidation and revision policy. (**A-M15-AC-002**)
- **A-M15-FR-003** — Screening writes MUST be Executive-only and stop after confirmation. Rejected attempts MUST preserve both applications and the schedule. (**A-M15-AC-003**)
- Apply [shared PA3 requirements and Fix these regressions](../PA3-member-A.md#shared-requirements-and-acceptance) wherever relevant.

### Key Entities *(include if feature involves data)*

- Application screening status and eligibility. The target key is application ID.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **A-M15-SC-001** — Only the targeted application's status changes per accepted action. Every generated assignment is traceable to a shortlisted application.

## Assumptions

- **Inputs** — Campaign/application identity and `SHORTLISTED` or `REJECTED` decision as described by the master plan. The exact A wire shape needs contract review.
- **Outputs** — Authoritative updated status for that application, recalculated review display, and the correct schedule eligibility or lock response.
- **Dependencies and contract boundary** — M13 and M14 supply the review context. B [schedule generation and confirmation](../../docs/api/07-schedules.md) use the resulting eligibility and revision. A screening writes and Q02 invalidation need contract coverage.
- **Scope and acceptance limits** — Screening is separate from Pass/Fail results and publication. Navigating the three Executive screens never creates an application.
