# Feature Specification: M03 — Campaign lifecycle

**Feature Branch**: `docs/pa3-a-specification`\
**Created**: 2026-11-30\
**Status**: Draft for owner and peer review\
**Input**: PA3 Member A prompt pack, P3 module M03\
**Trace**: C1, C3, C4, C7, C9 · F1, F3, F9 · R1, R7 · rubric 1, 3, 4, 5

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Draft, preview and publish a campaign (Priority: P1)

An Executive prepares a campaign, checks how applicants will see it and publishes valid recruitment data.

**Why this priority** — C3 feeds public discovery, interview setup and application review from the same campaign.

**Independent Test** — Save an incomplete draft, reload it, preview, attempt invalid publish, then publish a corrected campaign and open the public view.

**Acceptance Scenarios**

1. **A-M03-AC-001** · **Given** a new campaign with some valid draft fields, **When** the Executive saves and previews it, reloads the editor and visits the public screen, **Then** the draft data returns and the new campaign is absent from public discovery.
2. **A-M03-AC-002** · **Given** incomplete details, inverted dates or an invalid position quota, **When** the Executive attempts to publish, corrects the errors and retries, **Then** the form retains input on refusal and the corrected campaign appears publicly with the same ID and timeline.
3. **A-M03-AC-003** · **Given** a published campaign plus a confirmed schedule for that same campaign, **When** users follow the setup and review links, inspect application availability before and after the close boundary, then attempt a campaign write after confirmation, **Then** all views use the same dates and ID, submission closes at the agreed point, and the confirmed campaign remains unchanged.

### Edge Cases

- Keep an already-published closed campaign readable where the existing public projection exposes it. Q01 covers coexistence with B's seeded direct-entry campaign.

## Requirements *(mandatory)*

### Functional Requirements

- **A-M03-FR-001** — An Executive MUST create and edit a Draft, save it and reload the saved values. Preview MUST show draft details without making it public. (**A-M03-AC-001**)
- **A-M03-FR-002** — Publish MUST require campaign details and valid dates and nested rows, including positive position quotas. Missing fields, a close date before open, or a nonpositive quota MUST return field feedback without changing publication state. (**A-M03-AC-002**)
- **A-M03-FR-003** — C3 MUST link to setup and review for the same campaign. The agreed timeline MUST govern open and closed submission states. After confirmation the editor MUST be read-only and attempted campaign mutations MUST be refused with 409. (**A-M03-AC-003**)
- Apply [shared PA3 requirements and Fix these regressions](../PA3-member-A.md#shared-requirements-and-acceptance) wherever relevant.

### Key Entities *(include if feature involves data)*

- Campaign, dated publication window, linked departments and positions, and confirmed schedule lock.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **A-M03-SC-001** — The public, review and schedule screens display one timeline. Every failed publish preserves the draft and points to the offending inputs.

## Assumptions

- **Inputs** — Campaign ID for existing records, name, club, description, opensAt, closesAt, instructions and M04/M05 department and position fields. Interview setup and duration follow B's existing setup contract.
- **Outputs** — Saved draft or published campaign, a preview using draft content, public acceptingApplications at the agreed boundary, associated validation errors or a confirmed-state refusal.
- **Dependencies and contract boundary** — Reuse [public projection](../../docs/api/02-campaigns.md), [B setup](../../docs/api/04-interview-setup.md) and [B confirmation](../../docs/api/07-schedules.md). A's Executive campaign read/write, publish and draft payload need contract coverage. M04/M05 own nested rows.
- **Scope and acceptance limits** — One discoverable recruitment campaign at a time. The existing B replay stays reproducible. Q01 proposes starting with the B seed and publishing the newly created campaign for the walkthrough. Use a single shared date source and keep published dates and application IDs through the visible milestones. The milestone operations await joint review. [Q01 review](../_crosscutting/pa3-a/research.md)

P8 lifecycle acceptance: publishing while another selected window has not ended returns conflict without changing selection. Completing a historical confirmed campaign is allowed only when the shared-clock guard is satisfied; verify both safe/no-op success and refusal past another active deadline.
