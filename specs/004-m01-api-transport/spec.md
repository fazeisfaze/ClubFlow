# Feature Specification: M01 — API Transport

**Feature Branch**: `feat/pa3-m01-api-transport`

**Created**: 2026-11-29

**Status**: Draft

**Input**: Member B's PA3 assignment, M01: All screens use one transport so a caller sees the same failure and retry behavior regardless of role.

**Ownership**: Member B; reviewer: Member A. **Trace**: C1–C11 / F1–F11; S4. Shared requirements are in [constitution articles IV and V](../../.specify/memory/constitution.md#article-iv--contract-first-api-and-pa3-mock).

## User Scenarios & Testing

### User Story 1 - Recover a failed data load (Priority: P1)

All screens use one transport so a caller sees the same failure and retry behavior regardless of role.

**Why this priority**: Every role needs a working session when the mock restarts.

**Independent Test**: Sign in, open one protected data view, switch the mock from error to normal and press Retry. Inspect the request log.

**Acceptance Scenarios**:

1. **Given** an authenticated read, **When** the view opens, **Then** send one relative /api request with the current Bearer token and render the returned DTO.
2. **Given** a 500 in error mode, **When** the mock restarts in normal mode and Retry is pressed, **Then** reuse the valid session and replace the error with data without reloading. A 400 preserves individual field errors; do not automatically replay writes.

### Edge Cases

- An empty nested list is a successful response; a failed write must not be retried automatically.
- When a request is cancelled because the caller navigated away, the old response must not overwrite the next screen's state.
- Use the same transport for protected PDF and CSV downloads. Preserve the media type; do not parse successful downloads as JSON.

## Requirements

### Functional Requirements

- **FR-001**: The system MUST send relative /api requests using the signed-in caller’s current token.
- **FR-002**: The system MUST distinguish loading, success (including empty lists), field errors and retryable failures.
- **FR-003**: The system MUST retry a failed read on demand without reloading the page.
- **FR-004**: The transport MUST support JSON, multipart form data and authenticated downloads. The browser sets the multipart boundary.
- **FR-005**: The transport MUST reject paths outside relative `/api/` before sending a request and MUST NOT share an earlier caller's response after sign-out.

### Key Entities

- **Inputs and outputs** (candidate types for contract review): `request(path:string, method:string, body?:JSON|FormData, signal?:AbortSignal) → resource DTO or {error:{code:string,message:string,fields:Record<string,string>,details:object}}`.
- **Dependencies and consumers**: A: M00 route guards and M02 token context; all resource contracts → every client module.

## Success Criteria

### Measurable Outcomes

- **SC-001**: One read on entry and one on Retry; recovery requires zero additional sign-ins.
- **SC-002**: Both acceptance scenarios can be demonstrated independently of unfinished upstream screens using the agreed PA3 fixtures.

## Assumptions

- **Module boundary**: client/src/lib/api; shared request and error handling.
- **Scope**: PA3 mock behavior only. The reviewed `docs/api/` contract governs wire names and limits. See [plan](plan.md) and [tasks](tasks.md) for implementation and evidence.
- **Open decision**: [NEEDS CLARIFICATION: Agree with A on the auth hook and how a 401 invalidates the session.]
