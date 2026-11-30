# Implementation Plan: M04 — Campaign departments

**Date** 2026-11-30 · **Spec** [M04](spec.md) · **Status** P6 review draft · **Owner** Member A · **Reviewer** Member B

## Summary

Edit nested department rows inside the campaign draft and protect references on save. The requirement and acceptance pairs are `A-M04-FR-001…003` and `A-M04-AC-001…003`. Use the [shared acceptance requirements](../PA3-member-A.md#shared-requirements-and-acceptance) and the [integration plan](../_crosscutting/pa3-a/plan.md).

## Technical Context

- **Runtime and scope** — Node 24 for the Node-only mock and tests. React, Vite and local Tailwind for the static browser build. PA3 only.
- **Dependencies** — M03 editor and the M05 position editor. B M06/M07 consume only saved campaign/position data.
- **HTTP boundary** — [02-campaigns](../../docs/api/02-campaigns.md) · Executive draft POST/PUT and publish. No standalone organization endpoint.
- **Data and owner** — Campaign form owns row edits. Mock owns stable saved IDs, parent association and reference validation.
- **Quality target** — Work from the production build at 360, 768 and 1280 px. Test allowed and denied roles and normal, slow, error and empty screens where the module reads data.

## Constitution Check

P3 requirements and the P5 direction have requester approval. The contract-only change needs peer review and a staging commit before dependent provider or consumer work. Use the API as the source of business data. Write and run the behavioral RED first. Record a baseline-passing characterization as such, preserve passing B assertions and verify the resulting work against the approved contract.

## Project Structure

### Documentation

Use [spec.md](spec.md), [requirements checklist](checklists/requirements.md), [shared P4 decisions](../_crosscutting/pa3-a/research.md) and the canonical [contract inventory](../../docs/api/README.md).

### Source Code

- **Reuse** — `client/src/features/pa3/shared.jsx`, `mock/server.mjs`, `client/src/features/public-campaign/PublicCampaign.jsx`.
- **Proposed changes** — Department row editor inside proposed `client/src/features/pa3/CampaignEditor.jsx`. Extend proposed campaign draft validation beside its handler..
- **UI and data states** — Within `#/campaign`, support add/edit/remove rows, field-associated errors by submitted index and retained input. Use stable display keys when rows move.
- **Provider and fixture behavior** — New draft nested fields remain campaign-scoped. Refuse orphaning a referenced position and preserve B's department/position relationships.

## Verification and delivery

1. **RED first** — Save a draft with two rows, rename one, reorder or remove an empty row, then attempt an invalid nested write. RED because the current mock has no Executive draft endpoint or persisted nested edits.
2. **GREEN boundary** — Edit nested department rows inside the campaign draft and protect references on save. Keep implementation within the paths above and re-run unchanged target assertions.
3. **Positive, negative and boundary coverage** — Check missing name at publish, wrong-campaign ID, invalid row references, read-only confirmed state and preview matching saved order.
4. **Commands and evidence** — Run the relevant unit/HTTP tests through root `npm test` and use `node --test tests/pa3-mock.test.mjs` for existing B coverage on the replay-capable revision. Run `npm run lint`, `npm run format:check`, `npm run build` and the applicable production preview smoke. Add HTTP scenarios to proposed `tests/pa3-a-mock.test.mjs` or browser scenarios to proposed `scripts/check-pa3-a.mjs` under the single-writer policy. Record actual RED/GREEN commands, outputs and review evidence in the later `tasks.md`, `checks/pa3-a-verification.md` and `AI-LOG.md`. See [Quickstart](../_crosscutting/pa3-a/quickstart.md).

## Complexity Tracking

Rollback nested editor/validation while keeping the campaign shell. Re-run B public projection and position mappings.
