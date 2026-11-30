# Implementation Plan: M10 — Application submission

**Date** 2026-11-30 · **Spec** [M10](spec.md) · **Status** P6 review draft · **Owner** Member A · **Reviewer** Member B

## Summary

Submit the fixed form against actual slots and direct duplicate responses to the owned row. The requirement and acceptance pairs are `A-M10-FR-001…003` and `A-M10-AC-001…003`. Use the [shared acceptance requirements](../PA3-member-A.md#shared-requirements-and-acceptance) and the [integration plan](../_crosscutting/pa3-a/plan.md).

## Technical Context

- **Runtime and scope** — Node 24 for the Node-only mock and tests. React, Vite and local Tailwind for the static browser build. PA3 only.
- **Dependencies** — M02/M03/M05/M11, B M06/M08, and M12 for the submitted or existing record.
- **HTTP boundary** — [05-applications](../../docs/api/05-applications.md) · POST `/api/campaigns/:id/applications`. [04-interview-setup](../../docs/api/04-interview-setup.md) · Applicant slot read.
- **Data and owner** — Mock owns application identity and atomic validation/create. The form owns fixed fields, selected club slots and file reference. Use FormData and M01's browser-managed boundary.
- **Quality target** — Work from the production build at 360, 768 and 1280 px. Test allowed and denied roles and normal, slow, error and empty screens where the module reads data.

## Constitution Check

P3 requirements and the P5 direction have requester approval. The contract-only change needs peer review and a staging commit before dependent provider or consumer work. Use the API as the source of business data. Write and run the behavioral RED first. Record a baseline-passing characterization as such, preserve passing B assertions and verify the resulting work against the approved contract.

## Project Structure

### Documentation

Use [spec.md](spec.md), [requirements checklist](checklists/requirements.md), [shared P4 decisions](../_crosscutting/pa3-a/research.md) and the canonical [contract inventory](../../docs/api/README.md).

### Source Code

- **Reuse** — `client/src/features/public-campaign/PublicCampaign.jsx`, `client/src/features/pa3/shared.jsx`, `client/src/lib/api/request.mjs`, `mock/server.mjs`.
- **Proposed changes** — `client/src/features/pa3/Apply.jsx`. Add the multipart handler to the shared mock with its request limit and token-derived ownership..
- **UI and data states** — `#/apply?campaignId=…&positionId=…` retains both query values through sign-in. Disable duplicate submit, show 400 fields and 409 duplicate or closed feedback, and preserve inputs. Successful and duplicate outcomes link to the owned application.
- **Provider and fixture behavior** — Use actual slots for the same campaign; new application IDs coexist with seeded A01/A02 and appear in review immediately. Reject closed submissions except that existing duplicate lookup wins as documented.

## Verification and delivery

1. **RED first** — Open and submit two positions, repeat one, then close and submit on another account. RED because baseline returns 404 for submission and Apply is a handoff screen.
2. **GREEN boundary** — Submit the fixed form against actual slots and direct duplicate responses to the owned row. Keep implementation within the paths above and re-run unchanged target assertions.
3. **Positive, negative and boundary coverage** — Check 300/301 words, invalid slot and MIME and size through M11, role denial, owner uniqueness after concurrent submits, no new row/attachment on refusal.
4. **Commands and evidence** — Run the relevant unit/HTTP tests through root `npm test` and use `node --test tests/pa3-mock.test.mjs` for existing B coverage on the replay-capable revision. Run `npm run lint`, `npm run format:check`, `npm run build` and the applicable production preview smoke. Add HTTP scenarios to proposed `tests/pa3-a-mock.test.mjs` or browser scenarios to proposed `scripts/check-pa3-a.mjs` under the single-writer policy. Record actual RED/GREEN commands, outputs and review evidence in the later `tasks.md`, `checks/pa3-a-verification.md` and `AI-LOG.md`. See [Quickstart](../_crosscutting/pa3-a/quickstart.md).

## Complexity Tracking

Revert new submit slice and its consumers while preserving B Apply links and club slot read. Replay B seeded schedule unchanged.
