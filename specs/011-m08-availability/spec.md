# Feature Specification: M08 — Availability

**Feature Branch**: `011-m08-availability`

**Created**: 2026-11-29

**Status**: Draft

**Input**: [Member B assignment](../../ClubFlow_PA3_Member_B.md), M08: The Executive sets club slots, interviewer availability and one duration shared by the campaign.

**Ownership**: Member B; reviewer: Member A. **Trace**: C4, C8 / F4, F8; R5, R7. See the [PA3 delivery specification](../PA3-member-B.md) for shared acceptance rules.

## User Scenarios & Testing

### User Story 1 - Define a common interview window (Priority: P1)

The Executive sets club slots, interviewer availability and one duration shared by the campaign.

**Why this priority**: Applicants and interviewers must choose compatible times.

**Independent Test**: Save a November 7 window with a 20-minute duration; reopen it, then try a 25-minute duration and an inverted window.

**Acceptance Scenarios**:

1. **Given** the November 7 window, **When** 20 minutes is saved, **Then** scheduling uses that same duration for every interview and applicants select from the same club slots.
2. **Given** an end before start or duration 25, **When** saving, **Then** identify each invalid field and retain valid values. Changing configuration requires rechecking the draft before confirmation.

### Edge Cases

- A window shorter than one interview cannot produce a slot.

## Requirements

### Functional Requirements

- **FR-001**: The system MUST use one interview date and one duration of 15, 20 or 30 minutes per campaign.
- **FR-002**: The system MUST allow the Executive to associate interviewer availability with existing club slots.
- **FR-003**: The system MUST keep invalid values available for correction and recheck the draft after configuration changes.

### Key Entities

- **Inputs and outputs** (candidate types for contract review): `{date:ISODate, durationMinutes:15|20|30, slots:[{id:string,start:HH:mm,end:HH:mm}], interviewerSlots:[{interviewerId:string,slotIds:string[]}]} → saved configuration`.
- **Dependencies and consumers**: M07 interviewer IDs; club slots feed A's M10 and B's M16–M19.

## Success Criteria

### Measurable Outcomes

- **SC-001**: All valid interviews in the 20-minute fixture last 20 minutes; neither invalid edit replaces the saved configuration.
- **SC-002**: Both acceptance scenarios can be demonstrated independently of unfinished upstream screens using the agreed PA3 fixtures.

## Assumptions

- **Module boundary**: Executive interview setup / slot and duration fields.
- **Scope**: PA3 mock behavior only. The reviewed `docs/api/` contract governs wire names and limits. See [plan](plan.md) and [tasks](tasks.md) for implementation and evidence.
- **Open decision**: [NEEDS CLARIFICATION: Agree timezone and how a changed slot referenced by existing applications is handled.]
