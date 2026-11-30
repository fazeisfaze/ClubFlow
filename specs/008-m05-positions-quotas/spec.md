# Feature Specification: M05 — Positions and quotas

**Feature Branch**: `docs/pa3-a-specification`\
**Created**: 2026-11-30\
**Status**: Draft for owner and peer review\
**Input**: PA3 Member A prompt pack, P3 module M05\
**Trace**: C1, C3–C5 · F1, F3–F5 · R1, R7 · rubric 1, 4, 5

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Configure recruitable positions (Priority: P1)

An Executive fills in positions and quotas so applicants and interview setup refer to the same openings.

**Why this priority** — Stable positions tie public Apply links and interviewer qualification to applications.

**Independent Test** — Add two positions across department rows, edit a quota, save, publish and follow one public Apply link.

**Acceptance Scenarios**

1. **A-M05-AC-001** · **Given** a position under a saved department, **When** the Executive edits its description, saves and reloads its preview, **Then** the position remains under the right department with the same ID and updated description.
2. **A-M05-AC-002** · **Given** positions with quotas 0, a fraction, and 1 in separate publish attempts, **When** the Executive submits each for publication, **Then** the first two are refused at the quota input and the valid quota can publish when all other fields are valid.
3. **A-M05-AC-003** · **Given** an opening with a saved application and interviewer mapping, **When** an Executive attempts a change that would invalidate the references or edits the position after confirmation, **Then** the documented policy applies before confirmation and the confirmed campaign and references remain unchanged after confirmation.

### Edge Cases

- Q02 covers removal or reassignment of a position referenced by an application, interviewer or draft schedule.

## Requirements *(mandatory)*

### Functional Requirements

- **A-M05-FR-001** — The Executive MUST be able to add, edit and remove position rows under the correct department. Existing IDs MUST stay stable when editable content changes. (**A-M05-AC-001**)
- **A-M05-FR-002** — Publishing MUST require position title, description, requirements and a positive integer quota, with indexed validation feedback and retained values. (**A-M05-AC-002**)
- **A-M05-FR-003** — Published position IDs MUST be used by B setup and C1 Apply. Mutations of referenced positions MUST follow Q02, and confirmed-campaign changes MUST be refused. (**A-M05-AC-003**)
- Apply [shared PA3 requirements and Fix these regressions](../PA3-member-A.md#shared-requirements-and-acceptance) wherever relevant.

### Key Entities *(include if feature involves data)*

- Position, parent department, campaign and quota. Applications and interviewer mappings reference position IDs.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **A-M05-SC-001** — Each published Apply link and B setup mapping opens or selects the same position by ID. No invalid quota reaches the public view.

## Assumptions

- **Inputs** — Campaign and department IDs, position ID for existing rows, title, description, requirements and quota.
- **Outputs** — Saved positions with stable IDs and integer quotas, or feedback associated with the position row.
- **Dependencies and contract boundary** — Coordinate M03/M04 draft rules, M10 Apply selection and [B public and setup reads](../../docs/api/README.md). A campaign write shape and handling of referenced positions need agreement.
- **Scope and acceptance limits** — The quota is campaign configuration. The spec establishes no additional automatic ranking or closing behavior based on quota.
