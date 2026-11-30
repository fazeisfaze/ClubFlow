# Feature Specification: M11 — CV selection and access

**Feature Branch**: `docs/pa3-a-specification`\
**Created**: 2026-11-30\
**Status**: Draft for owner and peer review\
**Input**: PA3 Member A prompt pack, P3 module M11\
**Trace**: C5, C7, C10 · F5, F7, F10 · R2 · S4, S5 scope · rubric 1, 4, 5

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Attach and open a CV in the correct role (Priority: P1)

An Applicant selects a fictional PDF CV. Executives, the owning Applicant and assigned Interviewers can read the artifact where authorized.

**Why this priority** — Fast validation and role-scoped access protect the fixed form and interview flow.

**Independent Test** — Submit a fixture PDF at the agreed limit and one byte over, then open the accepted CV using an owner and an unrelated account.

**Acceptance Scenarios**

1. **A-M11-AC-001** · **Given** a PDF at the exact threshold, a PDF one byte over, and a non-PDF file, **When** each is selected for an otherwise valid form, **Then** the boundary PDF can proceed and the other selections receive associated errors with no submit request.
2. **A-M11-AC-002** · **Given** two applications for one Applicant with accepted fictional PDF selections, **When** an Executive opens each CV from the matching review drawer, **Then** each access request targets its own application ID and returns the documented PDF response.
3. **A-M11-AC-003** · **Given** an owned application, an unconfirmed draft assignment and a confirmed assignment for the authorized Interviewer, **When** allowed and unrelated callers attempt CV reads, **Then** the allowed callers obtain the PDF only at the documented stage and denied callers receive no bytes.

### Edge Cases

- Q03 proposes accepting a PDF at 5,000,000 bytes and rejecting 5,000,001 bytes. The write validation rules and multipart response await contract review. Reuse the protected sample PDF for accepted mock attachments. [Q03 review](../_crosscutting/pa3-a/research.md)

## Requirements *(mandatory)*

### Functional Requirements

- **A-M11-FR-001** — A visibly labeled CV input MUST reject non-PDF files and files above the agreed 5 MB threshold before sending. The form MUST retain the selection after another field fails where the browser permits. (**A-M11-AC-001**)
- **A-M11-FR-002** — An accepted application MUST have its own documented CV reference. If the mock supplies a sample PDF, it MUST serve that artifact through the same protected read contract. (**A-M11-AC-002**)
- **A-M11-FR-003** — CV access MUST follow B's existing Executives, owning Applicants and assigned Interviewers policy. Unassigned Interviewers, other Applicants and signed-out callers MUST receive the documented denial. (**A-M11-AC-003**)
- Apply [shared PA3 requirements and Fix these regressions](../PA3-member-A.md#shared-requirements-and-acceptance) wherever relevant.

### Key Entities *(include if feature involves data)*

- CV reference owned by an application, with a protected PDF projection.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **A-M11-SC-001** — Evaluate the size boundary, ownership and confirmation boundaries independently. Every rejected selection has an input-associated error.

## Assumptions

- **Inputs** — Selected file, application ID on read, and the actor's token. The precise byte threshold and file checks are Q03.
- **Outputs** — An associated attachment reference for an accepted application, an accessible validation error, or the protected PDF response.
- **Dependencies and contract boundary** — M10 owns form submission. Reuse [B CV read](../../docs/api/08-interviews.md) and [M01](../004-m01-api-transport/spec.md). Use the same application ID in M14/M20. The write contract still needs agreed metadata and mock attachment behavior.
- **Scope and acceptance limits** — Use fictional sample PDFs. Production byte-signature checks, file storage and secure filename handling fall under PA4 S5.
