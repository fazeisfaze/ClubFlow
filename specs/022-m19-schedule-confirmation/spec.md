# Feature Specification: M19 — Schedule Confirmation

**Feature Branch**: `022-m19-schedule-confirmation`

**Created**: 2026-11-29

**Status**: Draft

**Input**: [Member B assignment](../../ClubFlow_PA3_Member_B.md), M19: The Executive confirms only a complete valid schedule and can distinguish confirmation from publishing outcomes.

**Ownership**: Member B; reviewer: Member A. **Trace**: C9 / F9; R7; S4. See the [PA3 delivery specification](../PA3-member-B.md) for shared acceptance rules.

## User Scenarios & Testing

### User Story 1 - Confirm a valid schedule (Priority: P1)

The Executive confirms only a complete valid schedule and can distinguish confirmation from publishing outcomes.

**Why this priority**: Confirmation is the point at which people may rely on their personal interview times.

**Independent Test**: Attempt confirmation on the initial fixture, then repair A02 and A04, verify closure and screening, confirm and reload.

**Acceptance Scenarios**:

1. **Given** applications closed, all reviewed and every shortlisted record assigned once without conflicts, **When** the Executive reviews the summary and confirms, **Then** show Confirmed. Disable editing and regeneration even after reload; lock campaign, application and screening edits; release only personal confirmed schedules.
2. **Given** the initial draft, **When** confirmation is requested, **Then** name A01, A02 and A04 and keep draft state. Also refuse open applications, pending reviews or stale settings even if every row appears assigned. Confirmation sends no result notification.

### Edge Cases

- A previously valid draft becomes ineligible if its settings change before final confirmation.

## Requirements

### Functional Requirements

- **FR-001**: The system MUST present a summary and recheck closure, completed screening, current settings and one valid assignment per shortlisted application.
- **FR-002**: The system MUST refuse confirmation with blocker reasons and affected IDs.
- **FR-003**: The system MUST lock campaign, screening and schedule edits after confirmation while retaining personal schedule access.

### Key Entities

- **Inputs and outputs** (candidate types for contract review): `campaignId:string + current draft → confirmed schedule or 409 with details.blockers:[{applicationId?:string,reason:string}]`.
- **Dependencies and consumers**: M17 evaluated rows, M18 saved draft, A: M03 campaign closure/M15 completed screening → M12 and M20 personal schedules.

## Success Criteria

### Measurable Outcomes

- **SC-001**: Initial refusal identifies A01, A02 and A04; after successful confirmation zero draft controls permit edits and zero result notices are sent.
- **SC-002**: Both acceptance scenarios can be demonstrated independently of unfinished upstream screens using the agreed PA3 fixtures.

## Assumptions

- **Module boundary**: Executive schedule / Approve & Confirm Schedule summary.
- **Scope**: PA3 mock behavior only. The reviewed `docs/api/` contract governs wire names and limits. See [plan](plan.md) and [tasks](tasks.md) for implementation and evidence.
- **Open decision**: [NEEDS CLARIFICATION: Agree with A how to move from accepting applications to closed during the demo without using the machine date.]
