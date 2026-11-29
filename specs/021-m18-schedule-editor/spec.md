# Feature Specification: M18 — Schedule Editor

**Feature Branch**: `021-m18-schedule-editor`

**Created**: 2026-11-29

**Status**: Draft

**Input**: [Member B assignment](../../ClubFlow_PA3_Member_B.md), M18: The Executive edits a draft without announcing an interview.

**Ownership**: Member B; reviewer: Member A. **Trace**: C8 / F8; R5–R7. See the [PA3 delivery specification](../PA3-member-B.md) for shared acceptance rules.

## User Scenarios & Testing

### User Story 1 - Repair and save the draft timetable (Priority: P1)

The Executive edits a draft without announcing an interview.

**Why this priority**: The Executive needs to resolve blocked assignments before approval.

**Independent Test**: Move A02 to 09:20–09:40 with Quốc Bảo/C101 and assign A04 to 10:00–10:20 with Quốc Bảo/C102. Save, reopen and export.

**Acceptance Scenarios**:

1. **Given** the shared draft, **When** A02 moves to 09:20–09:40 with Quốc Bảo/C101 and A04 receives a valid slot, **Then** recheck every affected row. Save Changes survives navigation, keeps the draft private and exports the displayed timetable.
2. **Given** an edit creating a room overlap, **When** saved, **Then** show both IDs and prevent confirmation. A failed save retains edits, never a false success.

### Edge Cases

- If saving fails, retain pending edits and distinguish them from the last saved version.

## Requirements

### Functional Requirements

- **FR-001**: The system MUST support Edit, Resolve and Assign Slot for the corresponding draft states.
- **FR-002**: The system MUST recheck affected rows on edits and save changes as a private draft.
- **FR-003**: The system MUST export the displayed timetable without confirming it.

### Key Entities

- **Inputs and outputs** (candidate types for contract review): `{applicationId:string,start:HH:mm,interviewerId:string,roomId:string} + draft settings → checked draft rows and reasons`.
- **Dependencies and consumers**: M16–M17 checked rows; A: M24 provides shared CSV behavior; M19 reads saved draft.

## Success Criteria

### Measurable Outcomes

- **SC-001**: After the two fixture repairs, five rows reopen as Proposed and the export contains the same five application IDs.
- **SC-002**: Both acceptance scenarios can be demonstrated independently of unfinished upstream screens using the agreed PA3 fixtures.

## Assumptions

- **Module boundary**: Executive schedule / Edit, Resolve, Assign Slot, Save Changes, Export.
- **Scope**: PA3 mock behavior only. The reviewed `docs/api/` contract governs wire names and limits. See [plan](plan.md) and [tasks](tasks.md) for implementation and evidence.
- **Open decision**: [NEEDS CLARIFICATION: Agree edit-versus-save request boundaries and exported columns with M24.]
