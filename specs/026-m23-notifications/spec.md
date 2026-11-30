# Feature Specification: M23 — Notifications

**Feature Branch**: `026-m23-notifications`

**Created**: 2026-11-29

**Status**: Draft

**Input**: [Member B assignment](../../ClubFlow_PA3_Member_B.md), M23: show applicants an in-app notice for each published result.

**Ownership**: Member B; reviewer: Member A. **Trace**: C11 / F11; R8; S4. See the [PA3 delivery specification](../PA3-member-B.md).

## User Scenarios & Testing

### User Story 1 - Read the result for a specific position (Priority: P1)

As an Applicant, I can follow a notice to the application it concerns, even if I applied for two positions in the same campaign.

**Why this priority**: A result attached to the wrong position misinforms the applicant even if the recorded decision is correct.

**Independent Test**: Start with A01 published and A02 recorded but unpublished. Compare Student A's inbox with another applicant's and open the notice.

**Acceptance Scenarios**:

1. **Given** A01 has a recorded result, **When** the Executive publishes it, **Then** Student A receives one notice linking to A01 and no other applicant receives it.
2. **Given** A02's result is still unpublished, **When** Student A opens the inbox, **Then** no notice discloses that result.
3. **Given** A01 already has a publication notice, **When** publication is retried, **Then** the inbox still contains only one notice for A01.

### Edge Cases

- An empty inbox shows zero notices and an explanation. Two published results for the same applicant remain separate notices.

## Requirements

### Functional Requirements

- **FR-001**: The system MUST deliver an in-app notice to the owning applicant only upon publication.
- **FR-002**: Each notice MUST identify the position and decision and link to the corresponding application.
- **FR-003**: Repeated publication MUST NOT duplicate the notice.

### Key Entities

- **Result notification**: Proposed input is the current caller's token. Output is a list of `{id:string, applicationId:string, positionId:string, decision:PASS|FAIL, publishedAt:timestamp}`.
- **Dependencies**: M22 publishes the result; M02 identifies the recipient; M12 supplies the applicant's detail view.

## Success Criteria

### Measurable Outcomes

- **SC-001**: Publishing A01 twice yields one A01 notice for Student A and zero A01 notices for any other applicant.
- **SC-002**: After publishing both A01 and A02, each notice opens its own application and displays the matching decision.

## Assumptions

- PA3 covers in-app notices only. Email, push and read receipts are outside scope. See [plan](plan.md) and [tasks](tasks.md).
- [NEEDS CLARIFICATION: Which M12 detail link will Member A expose for a notification's application ID?]
