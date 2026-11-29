# Feature Specification: M09 — Room Catalogue

**Feature Branch**: `012-m09-room-catalogue`

**Created**: 2026-11-29

**Status**: Draft

**Input**: [Member B assignment](../../ClubFlow_PA3_Member_B.md), M09: The Executive selects the existing rooms available for this campaign.

**Ownership**: Member B; reviewer: Member A. **Trace**: C4 / F4; R5, R7. See the [PA3 delivery specification](../PA3-member-B.md) for shared acceptance rules.

## User Scenarios & Testing

### User Story 1 - Choose rooms from the catalogue (Priority: P1)

The Executive selects the existing rooms available for this campaign.

**Why this priority**: A draft must use rooms the Executive has actually made available.

**Independent Test**: Load C101 and C102, save only C101 and inspect the draft room choices; repeat with an empty catalogue.

**Acceptance Scenarios**:

1. **Given** C101 and C102, **When** only C101 is selected and saved, **Then** schedule choices use only C101.
2. **Given** no rooms, **When** setup opens, **Then** show an empty catalogue. A shortlist without an available room remains Unassigned with a room reason; do not offer room creation.

### Edge Cases

- A room selected for the campaign may still be unavailable at the requested time.

## Requirements

### Functional Requirements

- **FR-001**: The system MUST list existing rooms and save the Executive’s selection.
- **FR-002**: The system MUST limit draft choices to selected rooms available for that slot.
- **FR-003**: The system MUST explain unavailable rooms without creating rooms or rejecting applicants.

### Key Entities

- **Inputs and outputs** (candidate types for contract review): `catalogue:[{id:string,name:string,availability:Slot[]}] + selectedRoomIds:string[] → saved selection`.
- **Dependencies and consumers**: M08 date/window; selected room IDs feed M16–M18.

## Success Criteria

### Measurable Outcomes

- **SC-001**: Selecting only C101 produces zero assignments in C102; an empty catalogue produces no selectable rooms.
- **SC-002**: Both acceptance scenarios can be demonstrated independently of unfinished upstream screens using the agreed PA3 fixtures.

## Assumptions

- **Module boundary**: Executive interview setup / room selector.
- **Scope**: PA3 mock behavior only. The reviewed `docs/api/` contract governs wire names and limits. See [plan](plan.md) and [tasks](tasks.md) for implementation and evidence.
- **Open decision**: [NEEDS CLARIFICATION: Agree whether zero selected rooms may be saved as incomplete setup.]
