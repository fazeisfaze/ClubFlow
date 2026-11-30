# Feature Specification: M16 — Schedule Generator

**Feature Branch**: `019-m16-schedule-generator`

**Created**: 2026-11-29

**Status**: Draft

**Input**: [Member B assignment](../../ClubFlow_PA3_Member_B.md), M16: The Executive requests a draft for eligible applications and sees what could be scheduled.

**Ownership**: Member B; reviewer: Member A. **Trace**: C8 / F8; R5. See the [PA3 delivery specification](../PA3-member-B.md) for shared acceptance rules.

## User Scenarios & Testing

### User Story 1 - Generate a shortlist-only draft (Priority: P1)

The Executive requests a draft for eligible applications and sees what could be scheduled.

**Why this priority**: The draft accounts for every eligible application before review.

**Independent Test**: Generate from five shortlisted applications and one rejected application; remove shared availability and compare the affected row.

**Acceptance Scenarios**:

1. **Given** the five shortlisted fixture applications, **When** the Executive generates a draft, **Then** display five API rows, never A06. A valid proposed row uses the first available qualified interviewer, common time and selected room in the documented order; fixed mock responses suffice.
2. **Given** no shared availability, **When** the draft returns, **Then** show Unassigned and the specific reason without changing screening status. Invalid dates/windows show field errors.

### Edge Cases

- A valid window with no qualified interviewer leaves the application unassigned.

## Requirements

### Functional Requirements

- **FR-001**: The system MUST accept one interview date after closure, a time window and a common permitted duration.
- **FR-002**: The system MUST return one draft row per shortlisted application, using the first valid time, qualified interviewer and available room where possible.
- **FR-003**: The system MUST show a specific Unassigned reason when no combination works.

### Key Entities

- **Inputs and outputs** (candidate types for contract review): `{campaignId:string,date:ISODate,start:HH:mm,end:HH:mm,durationMinutes:15|20|30} → draft with one assignment per shortlisted application`.
- **Dependencies and consumers**: A: M15 shortlisted application IDs; M07–M09 qualifications/slots/rooms; produces rows for M17–M19.

## Success Criteria

### Measurable Outcomes

- **SC-001**: The fixture produces five rows, no A06 row and no change to any screening decision.
- **SC-002**: Both acceptance scenarios can be demonstrated independently of unfinished upstream screens using the agreed PA3 fixtures.

## Assumptions

- **Module boundary**: Executive schedule / Generate Draft.
- **Scope**: PA3 mock behavior only. The reviewed `docs/api/` contract governs wire names and limits. See [plan](plan.md) and [tasks](tasks.md) for implementation and evidence.
- **Open decision**: [NEEDS CLARIFICATION: Agree stable traversal order and the mock scenario that returns the initial conflicting draft.]
