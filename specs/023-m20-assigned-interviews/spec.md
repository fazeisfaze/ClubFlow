# Feature Specification: M20 — Assigned Interviews

**Feature Branch**: `023-m20-assigned-interviews`

**Created**: 2026-11-29

**Status**: Draft

**Input**: [Member B assignment](../../ClubFlow_PA3_Member_B.md), M20: An Interviewer prepares for their own confirmed interviews and opens only the corresponding CVs.

**Ownership**: Member B; reviewer: Member A. **Trace**: C10 / F10; S4. See the [PA3 delivery specification](../PA3-member-B.md) for shared acceptance rules.

## User Scenarios & Testing

### User Story 1 - Open only assigned interviews and CVs (Priority: P1)

An Interviewer prepares for their own confirmed interviews and opens only the corresponding CVs.

**Why this priority**: Interviewers need the correct CV without exposure to other applications.

**Independent Test**: Sign in as int-content and int-comms against confirmed fixtures; open A01 directly using each account.

**Acceptance Scenarios**:

1. **Given** distinct int-content and int-comms assignments, **When** each signs in after C9, **Then** their own time, room and correct CV appear. int-content can read A01.
2. **Given** int-comms, **When** requesting A01 or its CV directly, **Then** deny access even though the same student owns A02. Before confirmation show a prerequisite message, never the draft.

### Edge Cases

- The same applicant may have another application assigned to a different interviewer.

## Requirements

### Functional Requirements

- **FR-001**: The system MUST list only the caller’s confirmed assignments, times and rooms.
- **FR-002**: The system MUST allow CV access only for an assigned application; omit screening notes.
- **FR-003**: The system MUST explain the absence of confirmed assignments on direct entry.

### Key Entities

- **Inputs and outputs** (candidate types for contract review): `caller token → [{assignmentId,applicationId,positionId,date,start,end,roomId,cvRef}] (string fields); omit private screening notes`.
- **Dependencies and consumers**: M19 confirmed assignments; A: M02 caller identity, M11 protected CV access → M21.

## Success Criteria

### Measurable Outcomes

- **SC-001**: Of the two interviewer accounts, only int-content can read A01 and its CV; neither sees a private screening note.
- **SC-002**: Both acceptance scenarios can be demonstrated independently of unfinished upstream screens using the agreed PA3 fixtures.

## Assumptions

- **Module boundary**: Interviewer home / assigned interviews and linked CV.
- **Scope**: PA3 mock behavior only. The reviewed `docs/api/` contract governs wire names and limits. See [plan](plan.md) and [tasks](tasks.md) for implementation and evidence.
- **Open decision**: [NEEDS CLARIFICATION: Agree protected CV reference and route with M11.]
