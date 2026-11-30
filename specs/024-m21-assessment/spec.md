# Feature Specification: M21 — Assessment

**Feature Branch**: `024-m21-assessment`

**Created**: 2026-11-29

**Status**: Draft

**Input**: [Member B assignment](../../ClubFlow_PA3_Member_B.md), M21: The assigned Interviewer submits feedback on one completed interview.

**Ownership**: Member B; reviewer: Member A. **Trace**: C10 / F10; R8; S4. See the [PA3 delivery specification](../PA3-member-B.md) for shared acceptance rules.

## User Scenarios & Testing

### User Story 1 - Assess a completed interview (Priority: P1)

The assigned Interviewer submits feedback on one completed interview.

**Why this priority**: Feedback must belong to the application actually interviewed.

**Independent Test**: Use one completed A01 assignment, submit feedback as its interviewer, reload, then repeat as the same and as another interviewer.

**Acceptance Scenarios**:

1. **Given** a completed confirmed A01 interview, **When** its assigned interviewer submits valid feedback, **Then** show one assessment on A01 only, including after reload.
2. **Given** an unconfirmed, incomplete or other interviewer's interview, **When** feedback is attempted, **Then** refuse it. A second submission cannot create a second assessment; retain input on a field error.

### Edge Cases

- Two submissions for the same assignment must not create duplicate feedback.

## Requirements

### Functional Requirements

- **FR-001**: The system MUST accept feedback only from the assigned interviewer after a confirmed interview is completed.
- **FR-002**: The system MUST associate the assessment with one assignment and application.
- **FR-003**: The system MUST refuse duplicate submissions and retain entered text after field errors.

### Key Entities

- **Inputs and outputs** (candidate types for contract review): `assignmentId:string + {feedback:string} → {assessmentId:string,assignmentId:string,applicationId:string,feedback:string}`.
- **Dependencies and consumers**: M19 confirmation, M20 assignment identity → M22 Executive review.

## Success Criteria

### Measurable Outcomes

- **SC-001**: A valid submission followed by a repeat produces exactly one A01 assessment and zero A02 assessments.
- **SC-002**: Both acceptance scenarios can be demonstrated independently of unfinished upstream screens using the agreed PA3 fixtures.

## Assumptions

- **Module boundary**: Assigned interview detail / assessment form.
- **Scope**: PA3 mock behavior only. The reviewed `docs/api/` contract governs wire names and limits. See [plan](plan.md) and [tasks](tasks.md) for implementation and evidence.
- **Open decision**: [NEEDS CLARIFICATION: Agree deterministic completion signal/test clock and feedback limits before contract approval.]
