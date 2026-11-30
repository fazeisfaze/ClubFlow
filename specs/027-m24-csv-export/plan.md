# Implementation Plan: M24 — Review CSV

**Date** 2026-11-30 · **Spec** [M24](spec.md) · **Status** P6 review draft · **Owner** Member A · **Reviewer** Member B

## Summary

Export all matching application rows with current filters and use the existing B schedule download unchanged. The requirement and acceptance pairs are `A-M24-FR-001…003` and `A-M24-AC-001…003`. Use the [shared acceptance requirements](../PA3-member-A.md#shared-requirements-and-acceptance) and the [integration plan](../_crosscutting/pa3-a/plan.md).

## Technical Context

- **Runtime and scope** — Node 24 for the Node-only mock and tests. React, Vite and local Tailwind for the static browser build. PA3 only.
- **Dependencies** — M13 query/ordering and B M18.
- **HTTP boundary** — [06-screening](../../docs/api/06-screening.md) · GET `/api/campaigns/:id/applications.csv`. [07-schedules](../../docs/api/07-schedules.md) · legacy schedule export.
- **Data and owner** — Filter state belongs to Review. The mock serializes allowed values from the matching rows. Use M01 to get an authenticated file and the returned filename.
- **Quality target** — Work from the production build at 360, 768 and 1280 px. Test allowed and denied roles and normal, slow, error and empty screens where the module reads data.

## Constitution Check

P3 requirements and the P5 direction have requester approval. The contract-only change needs peer review and a staging commit before dependent provider or consumer work. Use the API as the source of business data. Write and run the behavioral RED first. Record a baseline-passing characterization as such, preserve passing B assertions and verify the resulting work against the approved contract.

## Project Structure

### Documentation

Use [spec.md](spec.md), [requirements checklist](checklists/requirements.md), [shared P4 decisions](../_crosscutting/pa3-a/research.md) and the canonical [contract inventory](../../docs/api/README.md).

### Source Code

- **Reuse** — `client/src/features/pa3/Schedule.jsx`, `client/src/lib/api/request.mjs`, `mock/server.mjs`.
- **Proposed changes** — Export action inside proposed `client/src/features/pa3/Review.jsx`; share the review filter/sort before pagination in the mock..
- **UI and data states** — `#/applications` downloads selected review results, with action-level Retry/failure feedback. Keep `#/pa3/schedule` download and header unchanged.
- **Provider and fixture behavior** — Review CSV has its own header and excludes notes, contact and CV data. Empty matches return only the header. Serialize textual input safely for spreadsheet readers.

## Verification and delivery

1. **RED first** — Compare filtered multi-page review CSV to corresponding ordered app IDs and check no private columns. RED because baseline exposes only schedule CSV.
2. **GREEN boundary** — Export all matching application rows with current filters and use the existing B schedule download unchanged. Keep implementation within the paths above and re-run unchanged target assertions.
3. **Positive, negative and boundary coverage** — Check empty header, separators, quotes, newlines, wrong-role and order; use a separate assertion for both CSV headers.
4. **Commands and evidence** — Run the relevant unit/HTTP tests through root `npm test` and use `node --test tests/pa3-mock.test.mjs` for existing B coverage on the replay-capable revision. Run `npm run lint`, `npm run format:check`, `npm run build` and the applicable production preview smoke. Add HTTP scenarios to proposed `tests/pa3-a-mock.test.mjs` or browser scenarios to proposed `scripts/check-pa3-a.mjs` under the single-writer policy. Record actual RED/GREEN commands, outputs and review evidence in the later `tasks.md`, `checks/pa3-a-verification.md` and `AI-LOG.md`. See [Quickstart](../_crosscutting/pa3-a/quickstart.md).

## Complexity Tracking

Rollback review export without touching B schedule export. Re-run B CSV replay and downloaded artifact verification.
