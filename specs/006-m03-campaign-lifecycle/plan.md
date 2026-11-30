# Implementation Plan: M03 — Campaign lifecycle

**Date** 2026-11-30 · **Spec** [M03](spec.md) · **Status** P6 review draft · **Owner** Member A · **Reviewer** Member B

## Summary

Use one provider for seeded B and new walkthrough campaigns, with stable IDs, an explicit public selection and one demo clock. The requirement and acceptance pairs are `A-M03-FR-001…003` and `A-M03-AC-001…003`. Use the [shared acceptance requirements](../PA3-member-A.md#shared-requirements-and-acceptance) and the [integration plan](../_crosscutting/pa3-a/plan.md).

## Technical Context

- **Runtime and scope** — Node 24 for the Node-only mock and tests. React, Vite and local Tailwind for the static browser build. PA3 only.
- **Dependencies** — M00/M02/M04/M05 and B M06/M19. D02/D04 and approved contract in staging precede provider work.
- **HTTP boundary** — [02-campaigns](../../docs/api/02-campaigns.md) · public read, Executive create/read/save/publish, close and complete demo milestones. [04-interview-setup](../../docs/api/04-interview-setup.md) · setup read and save.
- **Data and owner** — Mock owns new/seeded campaign records and published selection. Form owns unsaved changes and receives authoritative draft or Published record. Date advances only through contract milestones.
- **Quality target** — Work from the production build at 360, 768 and 1280 px. Test allowed and denied roles and normal, slow, error and empty screens where the module reads data.

## Constitution Check

P3 requirements and the P5 direction have requester approval. The contract-only change needs peer review and a staging commit before dependent provider or consumer work. Use the API as the source of business data. Write and run the behavioral RED first. Record a baseline-passing characterization as such, preserve passing B assertions and verify the resulting work against the approved contract.

## Project Structure

### Documentation

Use [spec.md](spec.md), [requirements checklist](checklists/requirements.md), [shared P4 decisions](../_crosscutting/pa3-a/research.md) and the canonical [contract inventory](../../docs/api/README.md).

### Source Code

- **Reuse** — `mock/server.mjs`, `mock/schedule.mjs`, `mock/data/pa3.json`, `client/src/features/pa3/Workspace.jsx` and `client/src/features/public-campaign/PublicCampaign.jsx`.
- **Proposed changes** — `client/src/features/pa3/CampaignEditor.jsx`. Use existing B public presentation for preview with Executive-only draft data. Adapt scoped handlers in `mock/server.mjs`..
- **UI and data states** — `#/campaign` and optional campaignId query. Save Draft, Preview, Publish, Close applications, and link the same campaign to setup/review. Confirmed campaign settings render read-only. Map indexed validation errors without clearing rows.
- **Provider and fixture behavior** — Default remains closed B seed. Configure new setup by ID, keep B revision/private data isolated. Advance date in one process, protect seeded direct-entry IDs.

## Verification and delivery

1. **RED first** — Replay valid create, draft-only preview, invalid quota/date, valid publish, close and lock. RED because current mock recognizes one seeded campaign and has no draft or milestone handler.
2. **GREEN boundary** — Use one provider for seeded B and new walkthrough campaigns, with stable IDs, an explicit public selection and one demo clock. Keep implementation within the paths above and re-run unchanged target assertions.
3. **Positive, negative and boundary coverage** — Verify required fields, inclusive date boundary, duplicate milestone behavior and no public draft. Confirm B scoped routes still resolve old IDs after new publication.
4. **Commands and evidence** — Run the relevant unit/HTTP tests through root `npm test` and use `node --test tests/pa3-mock.test.mjs` for existing B coverage on the replay-capable revision. Run `npm run lint`, `npm run format:check`, `npm run build` and the applicable production preview smoke. Add HTTP scenarios to proposed `tests/pa3-a-mock.test.mjs` or browser scenarios to proposed `scripts/check-pa3-a.mjs` under the single-writer policy. Record actual RED/GREEN commands, outputs and review evidence in the later `tasks.md`, `checks/pa3-a-verification.md` and `AI-LOG.md`. See [Quickstart](../_crosscutting/pa3-a/quickstart.md).

## Complexity Tracking

Revert new campaign handlers and UI as a unit if selection, setup or revision regression appears. Preserve historic fixtures and rerun 22 B examples.

## P8 staging

First frontend acceptance covers save/preview and invalid publication. Positive UI publication belongs to A-INT-T007 after M04/M05. Provider tests create valid nested rows through the API. Publication rejects another not-yet-closed selected campaign; submissions require the selected published campaign. Old schedule completion cannot move time past another active deadline. Refusals preserve clock and records.
