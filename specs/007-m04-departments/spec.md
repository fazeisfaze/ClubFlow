# Feature Specification: M04 — Campaign departments

**Feature Branch**: `docs/pa3-a-specification`\
**Created**: 2026-11-30\
**Status**: Draft for owner and peer review\
**Input**: PA3 Member A prompt pack, P3 module M04\
**Trace**: C3 · F3 · R1, R7 · rubric 1, 4, 5

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Maintain the campaign's department rows (Priority: P1)

An Executive creates and edits department rows as part of the campaign draft.

**Why this priority** — Departments group positions consistently in the editor, preview and public campaign.

**Independent Test** — Add two departments to a draft, edit the second, remove an empty department and reload the saved campaign.

**Acceptance Scenarios**

1. **A-M04-AC-001** · **Given** two departments in a draft, **When** one row is renamed and an empty row removed before save and reload, **Then** the remaining department keeps its ID and its new name appears in preview.
2. **A-M04-AC-002** · **Given** a department with a position still referenced by application or setup data, **When** the Executive tries to remove the department, **Then** the operation either follows the reviewed reference policy or is refused with the affected row identified and existing references intact.
3. **A-M04-AC-003** · **Given** an unnamed draft department, an unauthorized caller and a confirmed campaign, **When** publish or department writes are attempted, **Then** the draft row gets its own error and the unauthorized or locked writes leave saved data unchanged.

### Edge Cases

- Q02 determines whether a change that affects referenced rows is refused or causes an explicitly reviewed update to dependent state.

## Requirements *(mandatory)*

### Functional Requirements

- **A-M04-FR-001** — The Executive MUST be able to add, edit and remove department rows in a draft. Saving MUST retain stable IDs for existing departments and keep each row within its campaign. (**A-M04-AC-001**)
- **A-M04-FR-002** — Removing a department MUST preserve the integrity of position references. Refused removals MUST identify the affected row and retain the remaining input. (**A-M04-AC-002**)
- **A-M04-FR-003** — Missing required department data at publish MUST show indexed field feedback. Other roles and confirmed-campaign writes MUST be refused without changing the department list. (**A-M04-AC-003**)
- Apply [shared PA3 requirements and Fix these regressions](../PA3-member-A.md#shared-requirements-and-acceptance) wherever relevant.

### Key Entities *(include if feature involves data)*

- A department belongs to one campaign and owns zero or more draft position rows.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **A-M04-SC-001** — No saved position has an orphaned department. One indexed error can be traced to its own input after rows are added or removed.

## Assumptions

- **Inputs** — Campaign ID, department ID when editing an existing row, and department names in the draft. Position references are checked with M05.
- **Outputs** — A refreshed ordered department list with stable saved IDs, or an associated field or state error when a change is invalid.
- **Dependencies and contract boundary** — M03 handles save and publish. M05 handles child positions. [B's public read](../../docs/api/02-campaigns.md) already exposes `departments` and `positions`. The campaign write shape and nested field paths require contract review.
- **Scope and acceptance limits** — Department administration is confined to the campaign editor.
