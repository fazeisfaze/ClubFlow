# Implementation Plan: M05 — Positions and quotas

**Date** 2026-11-30 · **Spec** [M05](spec.md) · **Status** P6 review draft · **Owner** Member A · **Reviewer** Member B

## Summary

Keep position IDs stable across draft saves and validate required position fields on publish. The requirement and acceptance pairs are `A-M05-FR-001…003` and `A-M05-AC-001…003`. Use the [shared acceptance requirements](../PA3-member-A.md#shared-requirements-and-acceptance) and the [integration plan](../_crosscutting/pa3-a/plan.md).

## Technical Context

- **Runtime and scope** — Node 24 for the Node-only mock and tests. React, Vite and local Tailwind for the static browser build. PA3 only.
- **Dependencies** — M03/M04, B M06/M07 and M10.
- **HTTP boundary** — [02-campaigns](../../docs/api/02-campaigns.md) · campaign draft create/save and publish. [04-interview-setup](../../docs/api/04-interview-setup.md) · position mappings.
- **Data and owner** — Campaign form owns draft rows. Persisted position belongs to one department and campaign. Setup and Apply use saved IDs.
- **Quality target** — Work from the production build at 360, 768 and 1280 px. Test allowed and denied roles and normal, slow, error and empty screens where the module reads data.

## Constitution Check

P3 requirements and the P5 direction have requester approval. The contract-only change needs peer review and a staging commit before dependent provider or consumer work. Use the API as the source of business data. Write and run the behavioral RED first. Record a baseline-passing characterization as such, preserve passing B assertions and verify the resulting work against the approved contract.

## Project Structure

### Documentation

Use [spec.md](spec.md), [requirements checklist](checklists/requirements.md), [shared P4 decisions](../_crosscutting/pa3-a/research.md) and the canonical [contract inventory](../../docs/api/README.md).

### Source Code

- **Reuse** — `client/src/features/public-campaign/PublicCampaign.jsx`, `client/src/features/pa3/Setup.jsx` and `mock/server.mjs`.
- **Proposed changes** — Position row editor inside proposed `client/src/features/pa3/CampaignEditor.jsx` and scoped nested validation in `mock/server.mjs`..
- **UI and data states** — `#/campaign` adds, changes and removes positions. Display indexed title, description, requirements and quota errors, keep all entered values, and show saved data in Preview.
- **Provider and fixture behavior** — Use contract's 0/null draft allowance and 1–1,000 publication bounds. Reject fractional quota and broken references. Preserve the seeded Apply IDs and B mappings.

## Verification and delivery

1. **RED first** — Attempt publish with zero/fractional quota and preserve indexed values. RED because the API-backed editor has no implementation and the baseline does not publish edited positions.
2. **GREEN boundary** — Keep position IDs stable across draft saves and validate required position fields on publish. Keep implementation within the paths above and re-run unchanged target assertions.
3. **Positive, negative and boundary coverage** — Check min/max quota, stable ID and correct department on reorder; confirm Applicant Apply and Executive setup resolve the same published ID.
4. **Commands and evidence** — Run the relevant unit/HTTP tests through root `npm test` and use `node --test tests/pa3-mock.test.mjs` for existing B coverage on the replay-capable revision. Run `npm run lint`, `npm run format:check`, `npm run build` and the applicable production preview smoke. Add HTTP scenarios to proposed `tests/pa3-a-mock.test.mjs` or browser scenarios to proposed `scripts/check-pa3-a.mjs` under the single-writer policy. Record actual RED/GREEN commands, outputs and review evidence in the later `tasks.md`, `checks/pa3-a-verification.md` and `AI-LOG.md`. See [Quickstart](../_crosscutting/pa3-a/quickstart.md).

## Complexity Tracking

Revert position editor plus validation change before touching B selectors. Re-run C1 Apply links and C4 qualification fixtures.
