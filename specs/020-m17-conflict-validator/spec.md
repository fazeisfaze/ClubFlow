# Feature Specification: M17 — Conflict Validator

**Feature Branch**: `020-m17-conflict-validator`

**Created**: 2026-11-29

**Status**: Draft

**Input**: [Member B assignment](../../ClubFlow_PA3_Member_B.md), M17: The Executive can identify both interviews involved in each conflict.

**Ownership**: Member B; reviewer: Member A. **Trace**: C8, C9 / F8, F9; R5–R7. See the [PA3 delivery specification](../PA3-member-B.md) for shared acceptance rules.

## User Scenarios & Testing

### User Story 1 - Identify the interviews that overlap (Priority: P1)

The Executive can identify both interviews involved in each conflict.

**Why this priority**: An Executive cannot resolve a conflict without knowing both applications and the resource involved.

**Independent Test**: Check A01 and A02 in the shared fixture; repeat with just an interviewer overlap, just a room overlap, and back-to-back times.

**Acceptance Scenarios**:

1. **Given** A01 at 09:00–09:20 and A02 at 09:10–09:30 with different rooms/interviewers, **When** checked, **Then** mark both as applicant conflicts. Repeat with distinct applicants sharing only interviewer, then only room.
2. **Given** adjacent intervals on the same resource, **When** checked, **Then** do not mark overlap: startA < endB AND startB < endA on the same date. Missing or unqualified resources produce an unassigned reason, not a fictional overlap.

### Edge Cases

- An interview ending exactly when another starts shares no time with it.

## Requirements

### Functional Requirements

- **FR-001**: The system MUST check same-date intervals for shared applicant, interviewer or room.
- **FR-002**: The system MUST mark both affected rows and name the counterpart and resource.
- **FR-003**: The system MUST re-evaluate affected rows after edits and count statuses from the checked rows.

### Key Entities

- **Inputs and outputs** (candidate types for contract review): `assignments:[{applicationId,applicantId,interviewerId,roomId,date,start,end}] (IDs/clock values: strings) → rows with status, reason and conflicts:[{kind,otherApplicationId}]`.
- **Dependencies and consumers**: M16/M18 draft rows plus M07–M09 and applicant availability; M19 consumes blockers.

## Success Criteria

### Measurable Outcomes

- **SC-001**: The initial five rows report two Conflict, two Proposed and one Unassigned; adjacent intervals alone produce zero conflicts.
- **SC-002**: Both acceptance scenarios can be demonstrated independently of unfinished upstream screens using the agreed PA3 fixtures.

## Assumptions

- **Module boundary**: Draft row status, counterpart IDs and summary; internal validation, no separate endpoint required.
- **Scope**: PA3 mock behavior only. The reviewed `docs/api/` contract governs wire names and limits. See [plan](plan.md) and [tasks](tasks.md) for implementation and evidence.
- **Open decision**: [NEEDS CLARIFICATION: Agree failure-reason codes and display order with M18/M19.]
