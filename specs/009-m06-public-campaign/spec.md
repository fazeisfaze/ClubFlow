# Feature Specification: M06 — Public Campaign

**Feature Branch**: `feat/pa3-m06-public-campaign`

**Created**: 2026-11-29

**Status**: Draft

**Input**: Member B's PA3 assignment and the [public campaign contract](../../docs/api/02-campaigns.md). Visitors choose a position from a published campaign before signing in.

**Ownership**: Member B; reviewer: Member A. **Trace**: C1 / F1; S4. See the [ClubFlow constitution](../../.specify/memory/constitution.md) for shared acceptance rules.

## User Scenarios & Testing

### User Story 1 - Choose a position as a visitor (Priority: P1)

Visitors choose a position from a published campaign before signing in.

**Why this priority**: Applicants need the published terms before deciding where to apply.

**Independent Test**: Open the published campaign signed out; select Communications, sign in as studentA and inspect the application destination.

**Acceptance Scenarios**:

1. **Given** a published campaign, **When** a visitor opens its public page directly, **Then** show the dates, instructions and each department, position, description, quota and requirements. Apply carries the selected position through sign-in.
2. **Given** only a draft, **When** a visitor opens the public view, **Then** show no draft data and no usable Apply link. With empty nested positions, retain the campaign and explain that no positions are available.
3. **Given** a published campaign outside its application window, **When** a visitor or signed-in Applicant opens the public view, **Then** keep the campaign and position details readable and omit the Apply links. Use the API's `acceptingApplications` field to decide whether to offer those links.

### Edge Cases

- When a published campaign has no positions, retain its details and explain why no position can be selected.

## Requirements

### Functional Requirements

- **FR-001**: The system MUST expose only published campaigns to visitors.
- **FR-002**: The system MUST show the description, dates, instructions, departments and position details including quotas and requirements.
- **FR-003**: The system MUST require sign-in to apply and preserve the chosen position.

### Key Entities

- **Inputs and outputs** (candidate types for contract review): `public campaign ID → {name,club,description,opensAt,closesAt,instructions,departments:[{id,name,positions:[{id,title,quota:number,description,requirements}]}]} (text fields are strings)`.
- **Dependencies and consumers**: A: M03–M05 campaign/position data and M02/M10 sign-in/application destination.

## Success Criteria

### Measurable Outcomes

- **SC-001**: A visitor reaches the application for the same position after one sign-in; no draft campaign fields are exposed.
- **SC-002**: Both acceptance scenarios can be demonstrated independently of unfinished upstream screens using the agreed PA3 fixtures.

## Assumptions

- **Module boundary**: Public campaign detail → Apply link.
- **Scope**: PA3 mock behavior only. The reviewed `docs/api/` contract governs wire names and limits. See [plan](plan.md) and [tasks](tasks.md) for implementation and evidence.
- **Open decision**: [NEEDS CLARIFICATION: Agree on A's return-to application route and unavailable-campaign response.]
