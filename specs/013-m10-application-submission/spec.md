# Feature Specification: M10 — Application submission

**Feature Branch**: `docs/pa3-a-specification`\
**Created**: 2026-11-30\
**Status**: Draft for owner and peer review\
**Input**: PA3 Member A prompt pack, P3 module M10\
**Trace**: C1, C5, C6, C7, C8 · F1, F5 · R2, R3, R7 · S4, S5 scope · rubric 1, 3–5

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Apply for two positions in one campaign (Priority: P1)

A signed-in Applicant submits the fixed form for each position and can return to a previously submitted application.

**Why this priority** — Distinct application IDs drive independent screening, scheduling and results.

**Independent Test** — Follow a C1 Apply link through sign-in. Submit valid Content and Communications forms, then repeat one position and attempt a closed submission.

**Acceptance Scenarios**

1. **A-M10-AC-001** · **Given** an open campaign with two positions and contract-valid forms, **When** the Applicant submits to Content and Communications and opens My Applications, **Then** two distinct Submitted application IDs appear and both are available to Executive review.
2. **A-M10-AC-002** · **Given** an existing application for the requested position, **When** the same applicant submits again or presses submit twice, **Then** the original application opens and the number of records for that applicant, campaign and position remains one.
3. **A-M10-AC-003** · **Given** otherwise valid data after closure, 301 words, an invalid slot, or a non-Applicant session tested separately, **When** submission is attempted, **Then** the displayed error corresponds to the cause and there is no additional review row or CV record.

### Edge Cases

- At 300 words the statement may be accepted if the remaining input is valid. Test the selected file on errors within browser support and never put its contents in browser storage.

## Requirements *(mandatory)*

### Functional Requirements

- **A-M10-FR-001** — The application form MUST retain the intended position through sign-in and load actual availability from B's slots. Submission MUST use that actor and validate the fixed fields, PDF, statement and slot before creating one record. (**A-M10-AC-001**)
- **A-M10-FR-002** — Duplicate submission to the same position MUST return 409 with the original application ID and give the Applicant access to that record. The submit control MUST prevent duplicate in-flight submission. (**A-M10-AC-002**)
- **A-M10-FR-003** — The app MUST show field feedback and preserve entered values when closed, invalid or rejected. No refused request may create a record or attachment. (**A-M10-AC-003**)
- Apply [shared PA3 requirements and Fix these regressions](../PA3-member-A.md#shared-requirements-and-acceptance) wherever relevant.

### Key Entities *(include if feature involves data)*

- Application, signed-in Applicant, campaign, position, selected club availability and CV reference.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **A-M10-SC-001** — The C5 walkthrough creates exactly two records for two distinct positions and zero additional records for duplicate or closed submissions.

## Assumptions

- **Inputs** — Campaign ID and position ID from Apply, fixed student information, a PDF of at most 5 MB, a motivation statement of at most 300 words, and availability selected from actual club slots.
- **Outputs** — A new application ID and Submitted status, field errors with preserved input, or a 409 duplicate with the existing application ID and a path to its record.
- **Dependencies and contract boundary** — Reuse M02, M11, [public campaign](../../docs/api/02-campaigns.md) and [B slot reads](../../docs/api/04-interview-setup.md). The submit operation, multipart schema, fixed student fields and field keys need contract coverage. M12, M13 and B M16 consume shared records.
- **Scope and acceptance limits** — One application per Applicant, campaign and position. The Q01 walkthrough exercises the same campaign and newly created IDs before and after closure. Q03 proposes 5,000,000 bytes and 300 whitespace-delimited tokens and records the proposed student fields. The multipart contract is pending P5. [Q01 and Q03 review](../_crosscutting/pa3-a/research.md)

P8 submission acceptance: a new direct request to a superseded campaign returns 409 without a write, even if its dates are open. Existing duplicate precedence and historical owned reads remain as contracted.
