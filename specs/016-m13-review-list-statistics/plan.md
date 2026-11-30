# Implementation Plan: M13 — Review list and statistics

**Date** 2026-11-30 · **Spec** [M13](spec.md) · **Status** P6 review draft · **Owner** Member A · **Reviewer** Member B

## Summary

Load campaign-wide totals and the selected result page with race-safe search. The requirement and acceptance pairs are `A-M13-FR-001…003` and `A-M13-AC-001…003`. Use the [shared acceptance requirements](../PA3-member-A.md#shared-requirements-and-acceptance) and the [integration plan](../_crosscutting/pa3-a/plan.md).

## Technical Context

- **Runtime and scope** — Node 24 for the Node-only mock and tests. React, Vite and local Tailwind for the static browser build. PA3 only.
- **Dependencies** — M10 provides applications, M14/M15/M24 consume shared selection, B M16 handles next step.
- **HTTP boundary** — [06-screening](../../docs/api/06-screening.md) · GET `/api/campaigns/:id/applications` and review query.
- **Data and owner** — Mock computes campaign totals, filtered count and page from one ordered query. Browser owns query fields and selected row, compares responses to the active query and role.
- **Quality target** — Work from the production build at 360, 768 and 1280 px. Test allowed and denied roles and normal, slow, error and empty screens where the module reads data.

## Constitution Check

P3 requirements and the P5 direction have requester approval. The contract-only change needs peer review and a staging commit before dependent provider or consumer work. Use the API as the source of business data. Write and run the behavioral RED first. Record a baseline-passing characterization as such, preserve passing B assertions and verify the resulting work against the approved contract.

## Project Structure

### Documentation

Use [spec.md](spec.md), [requirements checklist](checklists/requirements.md), [shared P4 decisions](../_crosscutting/pa3-a/research.md) and the canonical [contract inventory](../../docs/api/README.md).

### Source Code

- **Reuse** — `client/src/features/pa3/shared.jsx`, `client/src/lib/api/request.mjs`, `mock/server.mjs`. Legacy `client/src/components/ApplicationsPage.jsx` is a layout reference..
- **Proposed changes** — `client/src/features/pa3/Review.jsx`. Keep the existing M01 transport and extend the resource hook if needed for cancellation..
- **UI and data states** — `#/applications` with optional campaignId. Keep filters, sort and page when the drawer closes. Adjust an invalidated final page after a write. Show zero rows/counts for empty, distinct no-match state, error Retry and scheduling link when a shortlist exists.
- **Provider and fixture behavior** — Review the selected campaign only and use stable tie ordering. Reuse filtering for M24 without using its page slice.

## Verification and delivery

1. **RED first** — Delay an old search while changing query, then screen the selected row on a filtered last page. RED because baseline list is PA2/local data and has no review API.
2. **GREEN boundary** — Load campaign-wide totals and the selected result page with race-safe search. Keep implementation within the paths above and re-run unchanged target assertions.
3. **Positive, negative and boundary coverage** — Check search, all status counts, wrong-role refusal, page bounds, slow loading, stale cancellation and no inaccurate totals.
4. **Commands and evidence** — Run the relevant unit/HTTP tests through root `npm test` and use `node --test tests/pa3-mock.test.mjs` for existing B coverage on the replay-capable revision. Run `npm run lint`, `npm run format:check`, `npm run build` and the applicable production preview smoke. Add HTTP scenarios to proposed `tests/pa3-a-mock.test.mjs` or browser scenarios to proposed `scripts/check-pa3-a.mjs` under the single-writer policy. Record actual RED/GREEN commands, outputs and review evidence in the later `tasks.md`, `checks/pa3-a-verification.md` and `AI-LOG.md`. See [Quickstart](../_crosscutting/pa3-a/quickstart.md).

## Complexity Tracking

Revert the A list without altering B scheduling. Re-run contract fixtures and C7 to C8 scoped navigation.
