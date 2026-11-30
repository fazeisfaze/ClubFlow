# Feature Specification: M24 — Application review CSV

**Feature Branch**: `docs/pa3-a-specification`\
**Created**: 2026-11-30\
**Status**: Draft for owner and peer review\
**Input**: PA3 Member A prompt pack, P3 module M24\
**Trace**: C7, C8 · F7, F8 · S4 · rubric 1, 3, 5

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Download the current review selection (Priority: P1)

An Executive downloads application review data with clear export scope and retains B's schedule export.

**Why this priority** — The CSV needs to match what the reviewer selected and remain private to the Executive role.

**Independent Test** — Apply a filter across several pages, export review data, then use the existing B schedule download separately.

**Acceptance Scenarios**

1. **A-M24-AC-001** · **Given** a filtered review spanning multiple pages with notes on A01 and A02, **When** the Executive downloads review CSV, **Then** ordered application IDs match the documented export scope and private notes are absent.
2. **A-M24-AC-002** · **Given** matching values containing CSV punctuation and a separate empty selection, **When** each selection is exported, **Then** a CSV reader returns the intended field values and the empty file contains only the header.
3. **A-M24-AC-003** · **Given** an Applicant session and an Executive with a working draft, **When** each attempts the review download and the Executive tries schedule CSV, **Then** the Applicant receives no CSV and the Executive can download the appropriate authorized files.

### Edge Cases

- If a filter or sort changes during export, tie the file to the query submitted with that download. Q04 determines whether pagination is included.

## Requirements *(mandatory)*

### Functional Requirements

- **A-M24-FR-001** — Review export MUST use authorized API data and the agreed selection, match its filter and sort, and exclude notes under the proposed policy. (**A-M24-AC-001**)
- **A-M24-FR-002** — The CSV MUST use documented headers and valid escaping for separators, quotes and line breaks, and return header-only output for zero matches. (**A-M24-AC-002**)
- **A-M24-FR-003** — Wrong-role users MUST be denied the review export. The Executive MUST still be able to download the existing schedule export from C8. (**A-M24-AC-003**)
- Apply [shared PA3 requirements and Fix these regressions](../PA3-member-A.md#shared-requirements-and-acceptance) wherever relevant.

### Key Entities *(include if feature involves data)*

- Review selection, exportable application fields, and the distinct B schedule export.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **A-M24-SC-001** — An independent CSV parse agrees row for row with the approved review scope. B schedule CSV still downloads with its documented contents.

## Assumptions

- **Inputs** — Executive session, campaign ID, current review filter and sort, and the agreed scope and column set in Q04.
- **Outputs** — CSV with documented headers and ordered data rows, header-only CSV for an empty selection, or actionable feedback on failure.
- **Dependencies and contract boundary** — M13 owns the review selection. A review export contract is missing. Reuse B's [schedule CSV](../../docs/api/07-schedules.md) for C8 with its existing behavior.
- **Scope and acceptance limits** — Executive only. Q04 proposes exporting all rows matching the current filter and sort across pages, with application ID, applicant display name, position, screening status and submitted time. Private notes and CV links stay out of the proposed columns. [Q04 review](../_crosscutting/pa3-a/research.md)
