# Feature Specification: M07 — Interviewer Assignment

**Feature Branch**: `010-m07-interviewer-assignment`

**Created**: 2026-11-29

**Status**: Draft

**Input**: [Member B assignment](../../ClubFlow_PA3_Member_B.md), M07: The Executive links interviewers to the positions they may interview for.

**Ownership**: Member B; reviewer: Member A. **Trace**: C4 / F4; R5, R7; S4. See the [PA3 delivery specification](../PA3-member-B.md) for shared acceptance rules.

## User Scenarios & Testing

### User Story 1 - Assign an interviewer to positions (Priority: P1)

The Executive links interviewers to the positions they may interview for.

**Why this priority**: Scheduling depends on knowing who is qualified for each application.

**Independent Test**: Assign Thu Linh to two positions, reopen setup, then submit an unknown position ID. Compare the saved mapping.

**Acceptance Scenarios**:

1. **Given** an interviewer covering two positions, **When** the Executive saves both IDs and reopens setup, **Then** both remain selected and can qualify assignments.
2. **Given** an unknown position ID, **When** setup is submitted, **Then** show the field error without changing the saved mapping. A confirmed campaign refuses changes.

### Edge Cases

- Renaming a position without changing its ID does not invalidate the assignment.

## Requirements

### Functional Requirements

- **FR-001**: The system MUST allow the Executive to assign an interviewer to one or more existing positions by ID.
- **FR-002**: The system MUST reject unknown positions without partially updating the mapping.
- **FR-003**: The system MUST refuse assignment changes after confirmation.

### Key Entities

- **Inputs and outputs** (candidate types for contract review): `interviewerId:string, positionIds:string[] → saved qualification mapping`.
- **Dependencies and consumers**: A: M05 position IDs; M08 shares the setup form; M16 and M18 consume qualifications.

## Success Criteria

### Measurable Outcomes

- **SC-001**: Both selected IDs survive reopening; an invalid edit changes zero saved assignments.
- **SC-002**: Both acceptance scenarios can be demonstrated independently of unfinished upstream screens using the agreed PA3 fixtures.

## Assumptions

- **Module boundary**: Executive interview setup / interviewer-position controls.
- **Scope**: PA3 mock behavior only. The reviewed `docs/api/` contract governs wire names and limits. See [plan](plan.md) and [tasks](tasks.md) for implementation and evidence.
- **Open decision**: [NEEDS CLARIFICATION: Agree whether removing the last position unassigns the interviewer or is a validation error.]
