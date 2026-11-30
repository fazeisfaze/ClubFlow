# Feature Specification: M22 — Results

**Feature Branch**: `025-m22-results`

**Created**: 2026-11-29

**Status**: Draft

**Input**: [Member B assignment](../../ClubFlow_PA3_Member_B.md), M22: The Executive records and separately publishes each application's final decision.

**Ownership**: Member B; reviewer: Member A. **Trace**: C11 / F11; R8; S4. See the [PA3 delivery specification](../PA3-member-B.md) for shared acceptance rules.

## User Scenarios & Testing

### User Story 1 - Record and publish one application result (Priority: P1)

The Executive records and separately publishes each application's final decision.

**Why this priority**: Recording a decision must not prematurely disclose it or alter another position’s outcome.

**Independent Test**: Record PASS for A01 and FAIL for A02, publish only A01, then sign in as studentA and inspect both applications.

**Acceptance Scenarios**:

1. **Given** A01 and A02 for Student A, **When** the Executive records PASS on A01 and FAIL on A02 but publishes only A01, **Then** C6 displays only A01's final decision. Both confirmed times remain visible.
2. **Given** no recorded decision, **When** Publish is requested, **Then** reject and create no notification. Applicants cannot record decisions or see unpublished outcomes.

### Edge Cases

- Publishing before a decision exists must leave both the result and notifications unchanged.

## Requirements

### Functional Requirements

- **FR-001**: The system MUST allow only the Executive to record Pass or Fail per application.
- **FR-002**: The system MUST separate recording from publication.
- **FR-003**: The system MUST show applicants only their own published decisions and retain their confirmed interview details.

### Key Entities

- **Inputs and outputs** (candidate types for contract review): `applicationId:string + {decision:PASS|FAIL} → recorded result; publish → {applicationId:string,decision:PASS|FAIL,publishedAt:timestamp}`.
- **Dependencies and consumers**: M21 assessment; ownership from A: M12; publication supplies M23 and C6.

## Success Criteria

### Measurable Outcomes

- **SC-001**: With two decisions recorded and one published, Student A sees exactly one result and still sees both confirmed interviews.
- **SC-002**: Both acceptance scenarios can be demonstrated independently of unfinished upstream screens using the agreed PA3 fixtures.

## Assumptions

- **Module boundary**: Executive results form; applicant application detail via M12.
- **Scope**: PA3 mock behavior only. The reviewed `docs/api/` contract governs wire names and limits. See [plan](plan.md) and [tasks](tasks.md) for implementation and evidence.
- **Open decision**: [NEEDS CLARIFICATION: Ask the product owners about screened-out applications if the team needs a final-result rule for them; cite the public answer.]
