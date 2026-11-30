# Implementation Plan: M15 — Screening decision

**Date** 2026-11-30 · **Spec** [M15](spec.md) · **Status** P6 review draft · **Owner** Member A · **Reviewer** Member B

## Summary

Update one application and invalidate only its campaign's working schedule when eligibility changes. The requirement and acceptance pairs are `A-M15-FR-001…003` and `A-M15-AC-001…003`. Use the [shared acceptance requirements](../PA3-member-A.md#shared-requirements-and-acceptance) and the [integration plan](../_crosscutting/pa3-a/plan.md).

## Technical Context

- **Runtime and scope** — Node 24 for the Node-only mock and tests. React, Vite and local Tailwind for the static browser build. PA3 only.
- **Dependencies** — M13/M14 and B M16–M19. Shared state and contract lock must be reviewed first.
- **HTTP boundary** — [06-screening](../../docs/api/06-screening.md) · PATCH `/api/applications/:id/screening`. [07-schedules](../../docs/api/07-schedules.md) · draft revision, generation and confirm.
- **Data and owner** — Mock owns screening status, draft eligibility and revision. UI updates from the response and refreshes list/count and draft projections when relevant.
- **Quality target** — Work from the production build at 360, 768 and 1280 px. Test allowed and denied roles and normal, slow, error and empty screens where the module reads data.

## Constitution Check

P3 requirements and the P5 direction have requester approval. The contract-only change needs peer review and a staging commit before dependent provider or consumer work. Use the API as the source of business data. Write and run the behavioral RED first. Record a baseline-passing characterization as such, preserve passing B assertions and verify the resulting work against the approved contract.

## Project Structure

### Documentation

Use [spec.md](spec.md), [requirements checklist](checklists/requirements.md), [shared P4 decisions](../_crosscutting/pa3-a/research.md) and the canonical [contract inventory](../../docs/api/README.md).

### Source Code

- **Reuse** — `mock/server.mjs`, `mock/schedule.mjs`, `client/src/features/pa3/Schedule.jsx`, `client/src/features/pa3/shared.jsx`.
- **Proposed changes** — Screening action in proposed `client/src/features/pa3/ReviewDrawer.jsx`, plus an application-scoped mutation in the shared mock..
- **UI and data states** — `#/applications` actions Shortlist Candidate and Reject affect the chosen row. Keep controls disabled while saving or confirmed. Surface 409 without dropping query state.
- **Provider and fixture behavior** — Changes in shortlist membership invalidate and advance the relevant existing draft. Equivalent decisions and other campaign changes do not advance it. Only shortlisted rows reach B. Confirmed lock rejects mutation.

## Verification and delivery

1. **RED first** — Shortlist A01, reject A02, alter eligibility against a current B draft and confirm with prior revision. RED because no A screening API and no invalidation from this mutation.
2. **GREEN boundary** — Update one application and invalidate only its campaign's working schedule when eligibility changes. Keep implementation within the paths above and re-run unchanged target assertions.
3. **Positive, negative and boundary coverage** — Check untouched notes and siblings, rejected A06 exclusion, stale confirmations, wrong-role refusal and confirmed locks.
4. **Commands and evidence** — Run the relevant unit/HTTP tests through root `npm test` and use `node --test tests/pa3-mock.test.mjs` for existing B coverage on the replay-capable revision. Run `npm run lint`, `npm run format:check`, `npm run build` and the applicable production preview smoke. Add HTTP scenarios to proposed `tests/pa3-a-mock.test.mjs` or browser scenarios to proposed `scripts/check-pa3-a.mjs` under the single-writer policy. Record actual RED/GREEN commands, outputs and review evidence in the later `tasks.md`, `checks/pa3-a-verification.md` and `AI-LOG.md`. See [Quickstart](../_crosscutting/pa3-a/quickstart.md).

## Complexity Tracking

Revert new screening handler and A controls. Preserve B revision checks and re-run B repairs, confirmation and the results slices.
