# Implementation Plan: M14 — Review drawer and private note

**Date** 2026-11-30 · **Spec** [M14](spec.md) · **Status** P6 review draft · **Owner** Member A · **Reviewer** Member B

## Summary

Read per-ID detail and save a private note while preserving list context. The requirement and acceptance pairs are `A-M14-FR-001…003` and `A-M14-AC-001…003`. Use the [shared acceptance requirements](../PA3-member-A.md#shared-requirements-and-acceptance) and the [integration plan](../_crosscutting/pa3-a/plan.md).

## Technical Context

- **Runtime and scope** — Node 24 for the Node-only mock and tests. React, Vite and local Tailwind for the static browser build. PA3 only.
- **Dependencies** — M11/M13/M15 and B M19 confirmed lock.
- **HTTP boundary** — [06-screening](../../docs/api/06-screening.md) · GET `/api/applications/:id` and PUT `/api/applications/:id/screening-note`. [08-interviews](../../docs/api/08-interviews.md) · CV.
- **Data and owner** — Drawer owns selected ID and unsaved note. The mock authoritatively stores note text per application; no other role projection includes it.
- **Quality target** — Work from the production build at 360, 768 and 1280 px. Test allowed and denied roles and normal, slow, error and empty screens where the module reads data.

## Constitution Check

P3 requirements and the P5 direction have requester approval. The contract-only change needs peer review and a staging commit before dependent provider or consumer work. Use the API as the source of business data. Write and run the behavioral RED first. Record a baseline-passing characterization as such, preserve passing B assertions and verify the resulting work against the approved contract.

## Project Structure

### Documentation

Use [spec.md](spec.md), [requirements checklist](checklists/requirements.md), [shared P4 decisions](../_crosscutting/pa3-a/research.md) and the canonical [contract inventory](../../docs/api/README.md).

### Source Code

- **Reuse** — `client/src/features/pa3/shared.jsx`, `client/src/lib/api/request.mjs`, `client/src/components/ApplicationsPage.jsx` as visual reference, `mock/server.mjs`.
- **Proposed changes** — `client/src/features/pa3/ReviewDrawer.jsx`. Use existing focusable button and error primitives. Add scoped note/detail handlers to the shared mock..
- **UI and data states** — In `#/applications`, show Side-by-side at wide widths and stacked nonmodal detail on narrow screens. Open/close by keyboard, restore focus, retain typed note on refusal, and show separate immutable state after confirm.
- **Provider and fixture behavior** — Keep A01/A02 notes independent. Confirmed lock returns 409; Applicant/Interviewer responses never include the note.

## Verification and delivery

1. **RED first** — Save note for A01, compare A02 and switch to other roles. RED because baseline lacks Executive detail and note endpoints. Add keyboard/order cases at 360/768/1280.
2. **GREEN boundary** — Read per-ID detail and save a private note while preserving list context. Keep implementation within the paths above and re-run unchanged target assertions.
3. **Positive, negative and boundary coverage** — Check oversized or empty-clearing note, failed save retention, visible bounded drawer/list, PDF ownership and stale detail request cancellation.
4. **Commands and evidence** — Run the relevant unit/HTTP tests through root `npm test` and use `node --test tests/pa3-mock.test.mjs` for existing B coverage on the replay-capable revision. Run `npm run lint`, `npm run format:check`, `npm run build` and the applicable production preview smoke. Add HTTP scenarios to proposed `tests/pa3-a-mock.test.mjs` or browser scenarios to proposed `scripts/check-pa3-a.mjs` under the single-writer policy. Record actual RED/GREEN commands, outputs and review evidence in the later `tasks.md`, `checks/pa3-a-verification.md` and `AI-LOG.md`. See [Quickstart](../_crosscutting/pa3-a/quickstart.md).

## Complexity Tracking

Rollback drawer and note mutation independently of list and B CV. Re-run B PDF and scope checks.
