# Feature Specification: M13 — Review list and statistics

**Feature Branch**: `docs/pa3-a-specification`\
**Created**: 2026-11-30\
**Status**: Draft for owner and peer review\
**Input**: PA3 Member A prompt pack, P3 module M13\
**Trace**: C7, C8 · F7, F8 · R4 · S4 · rubric 1–6

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Find and review applications for one campaign (Priority: P1)

An Executive works through incoming applications using accurate totals, search, filters, sorting, pagination and the drawer.

**Why this priority** — Screening decisions and scheduling need a list that stays coherent as applications change.

**Independent Test** — Open a campaign with multiple pages, reduce the list by search and filter, open a row and close it, then shortlist a record.

**Acceptance Scenarios**

1. **A-M13-AC-001** · **Given** two pages and a deliberately delayed first search, **When** the Executive changes search, sort and filter quickly, **Then** the rendered rows match the latest criteria and older responses cannot overwrite them.
2. **A-M13-AC-002** · **Given** a filtered page open on a row that leaves the filter after a screening update, **When** the Executive closes the drawer and the response refreshes the list, **Then** the query remains selected, counts recalculate and the page is adjusted only if it no longer exists.
3. **A-M13-AC-003** · **Given** a campaign with no shortlisted rows, followed by a successful shortlist, **When** the Executive loads review and later continues to scheduling while an Applicant tries the review route, **Then** the scheduling action appears for the authorized eligible campaign and the Applicant receives no review data.

### Edge Cases

- Distinguish an empty campaign from a search with no matches. Review counts can differ from the current page if the UI labels and contract state their scope.

## Requirements *(mandatory)*

### Functional Requirements

- **A-M13-FR-001** — The list MUST load real campaign rows and support search, status and position filters, sorting and pagination. Rapid input MUST debounce or cancel obsolete reads and never show an older response as current. (**A-M13-AC-001**)
- **A-M13-FR-002** — Statistics MUST distinguish campaign-wide application counts from `uniqueApplicants`, counting distinct authenticated owner IDs before filters/pagination. Two positions from one owner mean two applications and one applicant; owner IDs are not exposed. Empty data MUST show zero counts and no stale rows. Search, filter, sort and page MUST be retained when the drawer closes or a row changes, except for a page that no longer exists. (**A-M13-AC-002**)
- **A-M13-FR-003** — The Executive MUST reach the drawer, review CSV and the same campaign's schedule from the list. Scheduling MUST be offered once at least one application is shortlisted. Other roles MUST receive no Executive list or notes. (**A-M13-AC-003**)
- Apply [shared PA3 requirements and Fix these regressions](../PA3-member-A.md#shared-requirements-and-acceptance) wherever relevant.

### Key Entities *(include if feature involves data)*

- Executive review query, ordered page, summary counts and selected application.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **A-M13-SC-001** — Application counts satisfy total = submitted + shortlisted + rejected; 0 <= uniqueApplicants <= total. Empty campaign/mode yields zero summary counts; zero filter matches retains campaign-wide summary. A filtered empty state displays no ghost rows. Only the latest requested search is rendered.

## Assumptions

- **Inputs** — Campaign ID and reviewed search, filter, sort and pagination parameters. The shape and count scope are Q04.
- **Outputs** — Authorized application rows, derived statistics and pagination metadata, access to the selected drawer and CSV, and navigation to scheduling when eligible.
- **Dependencies and contract boundary** — M10 provides applications, M14 the drawer, M15 the decision state and M24 the export. B M16 links to the same campaign. Executive list and count contract coverage is missing.
- **Scope and acceptance limits** — Q04 proposes separately labeled campaign-wide status totals and filtered match count, default submitted-time descending, and ties by application ID ascending. The exact query choices and page boundaries await review. [Q04 review](../_crosscutting/pa3-a/research.md)
