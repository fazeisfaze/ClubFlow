# Feature Specification: M14 — Review drawer and private notes

**Feature Branch**: `docs/pa3-a-specification`\
**Created**: 2026-11-30\
**Status**: Draft for owner and peer review\
**Input**: PA3 Member A prompt pack, P3 module M14\
**Trace**: C7, C9 · F7 · R4, R7 · S4 · rubric 1, 4, 6

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Read the CV and keep a private note (Priority: P1)

An Executive reviews one application beside the list and saves a note scoped to that record.

**Why this priority** — The reviewer needs context while keeping notes private and unrelated applications intact.

**Independent Test** — Open A01 while a filter is active. Read its statement and CV, save a note, reload and compare A02, then inspect an Applicant and Interviewer view.

**Acceptance Scenarios**

1. **A-M14-AC-001** · **Given** a filtered review list at each required width, **When** the Executive opens A01, follows the CV action and closes the drawer with the keyboard, **Then** both list and detail remain readable at each width, the filter persists and focus returns to the activating row or a sensible list control.
2. **A-M14-AC-002** · **Given** A01 and A02 with existing notes and an invalid or failed save followed by a valid A01 note, **When** the Executive tries both saves and reloads the drawer, **Then** the failed value stays available to correct, the valid A01 note persists and A02 is unchanged.
3. **A-M14-AC-003** · **Given** an A01 private note and confirmed campaign, **When** the Applicant and Interviewer load their legitimate resources and the Executive tries a note edit, **Then** non-Executive data contains no note, and the locked write leaves the saved note unchanged.

### Edge Cases

- If note save fails while the row leaves the current page, preserve the unsaved value while the drawer is open and avoid applying it to another row.

## Requirements *(mandatory)*

### Functional Requirements

- **A-M14-FR-001** — The drawer MUST show the selected candidate, statement and authorized CV action. The list and detail MUST stay readable at 360, 768 and 1280 px, including after keyboard opening and closing. (**A-M14-AC-001**)
- **A-M14-FR-002** — Saving a note MUST change only the selected application. A refused save MUST keep the note text and display relevant field or state feedback. (**A-M14-AC-002**)
- **A-M14-FR-003** — The API and UI MUST scope notes to the Executive role and refuse modifications after confirmation. (**A-M14-AC-003**)
- Apply [shared PA3 requirements and Fix these regressions](../PA3-member-A.md#shared-requirements-and-acceptance) wherever relevant.

### Key Entities *(include if feature involves data)*

- Application detail and one private screening note scoped to that application.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **A-M14-SC-001** — A01 and A02 retain independent notes. All three target viewports allow reading the list and detail and navigating away with the keyboard.

## Assumptions

- **Inputs** — Campaign/application selection, application detail with statement and CV reference, and internal note text.
- **Outputs** — An Executive-only detail, protected PDF, saved note on its application, or associated errors with the typed note retained.
- **Dependencies and contract boundary** — M13 owns query state. M11 reuses [B CV access](../../docs/api/08-interviews.md). M15 shares the application ID. Detail and note edits need A contract coverage. Confirmed-state behavior follows B M19 and Q02.
- **Scope and acceptance limits** — Notes remain Executive-only across API responses, Applicant views, Interviewer views, errors and CSV. Keyboard operation must preserve the context of the list.
