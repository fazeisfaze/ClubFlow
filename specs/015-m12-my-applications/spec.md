# Feature Specification: M12 — My Applications

**Feature Branch**: `docs/pa3-a-specification`\
**Created**: 2026-11-30\
**Status**: Draft for owner and peer review\
**Input**: PA3 Member A prompt pack, P3 module M12\
**Trace**: C6, C9, C11 · F6, F9, F11 · R7, R8 · S4 · rubric 1–3, 6

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Follow each application and its outcome (Priority: P1)

An Applicant sees the screening status, confirmed interview and published result for each of their applications.

**Why this priority** — Each record has a separate timeline even when two applications belong to one student.

**Independent Test** — Open Student A's list before confirmation, after confirmation and after publishing A01 only, then repeat as Student B.

**Acceptance Scenarios**

1. **A-M12-AC-001** · **Given** Student A owns A01 and A02 and Student B has no matching records, **When** each opens or reloads My Applications in their own session, **Then** A01 and A02 are separate for Student A and absent for Student B.
2. **A-M12-AC-002** · **Given** A01 and A02 have different assigned times and the schedule is still a draft, **When** the Applicant reads before and after valid confirmation, **Then** no draft times appear and both applications show their own confirmed room and time afterward.
3. **A-M12-AC-003** · **Given** A01 has a published PASS and A02 has a private FAIL, **When** Student A follows the A01 result and notification links and Student B opens their list, **Then** only A01 exposes that outcome to its owner, no A02 result or private note appears and Student B sees their own data or empty state.

### Edge Cases

- A closed or rejected application remains visible to its owner. Any additional rejection messaging needs a documented product decision.

## Requirements *(mandatory)*

### Functional Requirements

- **A-M12-FR-001** — My Applications MUST show only the signed-in Applicant's records and keep positions and statuses separate across reload. (**A-M12-AC-001**)
- **A-M12-FR-002** — Confirmed interview time and room MUST appear only for the relevant application after C9. The list MUST reflect shared state when revisited. (**A-M12-AC-002**)
- **A-M12-FR-003** — Only published results and matching notices MUST be discoverable by the Applicant. The list MUST omit private notes and show an actionable empty state with zero records. (**A-M12-AC-003**)
- Apply [shared PA3 requirements and Fix these regressions](../PA3-member-A.md#shared-requirements-and-acceptance) wherever relevant.

### Key Entities *(include if feature involves data)*

- Owned application, authorized confirmed assignment, published result and notification link.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **A-M12-SC-001** — A01 and A02 keep independent statuses and interview times. A01 can show a published result while A02 still shows a pending result.

## Assumptions

- **Inputs** — Current Applicant session and own application IDs. Confirmation and publication are read from the shared B schedule and result state.
- **Outputs** — One row per owned application with position and Submitted, Shortlisted or Rejected status, confirmed interview time/room when present, and published result when present.
- **Dependencies and contract boundary** — M10 and M15 supply application state. Reuse [B results](../../docs/api/09-results.md) and [B notifications](../../docs/api/10-notifications.md). The owned list and applicant confirmed-time projection require contract coverage.
- **Scope and acceptance limits** — A draft interview and an unpublished result are absent from the Applicant view. Internal notes are Executive-only.
