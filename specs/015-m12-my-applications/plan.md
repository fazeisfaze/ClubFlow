# Implementation Plan: M12 — My Applications

**Date** 2026-11-30 · **Spec** [M12](spec.md) · **Status** P6 review draft · **Owner** Member A · **Reviewer** Member B

## Summary

Read only owned applications with their confirmed interview and published outcome joined from B state. The requirement and acceptance pairs are `A-M12-FR-001…003` and `A-M12-AC-001…003`. Use the [shared acceptance requirements](../PA3-member-A.md#shared-requirements-and-acceptance) and the [integration plan](../_crosscutting/pa3-a/plan.md).

## Technical Context

- **Runtime and scope** — Node 24 for the Node-only mock and tests. React, Vite and local Tailwind for the static browser build. PA3 only.
- **Dependencies** — M02/M10/M15 and B M19/M22/M23.
- **HTTP boundary** — [05-applications](../../docs/api/05-applications.md) · GET `/api/applications/mine`. [09-results](../../docs/api/09-results.md) and [10-notifications](../../docs/api/10-notifications.md) · existing owner projections.
- **Data and owner** — Mock joins application, assignment and result by application ID. Browser owns no copy of inter-feature data beyond the fetched view state.
- **Quality target** — Work from the production build at 360, 768 and 1280 px. Test allowed and denied roles and normal, slow, error and empty screens where the module reads data.

## Constitution Check

P3 requirements and the P5 direction have requester approval. The contract-only change needs peer review and a staging commit before dependent provider or consumer work. Use the API as the source of business data. Write and run the behavioral RED first. Record a baseline-passing characterization as such, preserve passing B assertions and verify the resulting work against the approved contract.

## Project Structure

### Documentation

Use [spec.md](spec.md), [requirements checklist](checklists/requirements.md), [shared P4 decisions](../_crosscutting/pa3-a/research.md) and the canonical [contract inventory](../../docs/api/README.md).

### Source Code

- **Reuse** — `client/src/features/pa3/shared.jsx`, `client/src/features/pa3/Notifications.jsx`, `mock/server.mjs`, `mock/schedule.mjs`.
- **Proposed changes** — `client/src/features/pa3/MyApplications.jsx` and the mock's owned list projection..
- **UI and data states** — Proposed `#/my-applications` with optional applicationId focus for duplicate and result handoffs. Show loading, Retry without reload, meaningful empty, status and pending interview/result messages.
- **Provider and fixture behavior** — Read A01/A02 separately. Show each confirmed time and room after C9, and only owned published results after C11. Cleared authentication cannot reveal stale rows.

## Verification and delivery

1. **RED first** — Read as Student A before and after confirmation/publication, and as Student B after switching accounts. RED because baseline lacks owned applications list.
2. **GREEN boundary** — Read only owned applications with their confirmed interview and published outcome joined from B state. Keep implementation within the paths above and re-run unchanged target assertions.
3. **Positive, negative and boundary coverage** — Direct reload and empty state, rejected application still visible, no note/private result or wrong-owner data, old request cancellation when account changes.
4. **Commands and evidence** — Run the relevant unit/HTTP tests through root `npm test` and use `node --test tests/pa3-mock.test.mjs` for existing B coverage on the replay-capable revision. Run `npm run lint`, `npm run format:check`, `npm run build` and the applicable production preview smoke. Add HTTP scenarios to proposed `tests/pa3-a-mock.test.mjs` or browser scenarios to proposed `scripts/check-pa3-a.mjs` under the single-writer policy. Record actual RED/GREEN commands, outputs and review evidence in the later `tasks.md`, `checks/pa3-a-verification.md` and `AI-LOG.md`. See [Quickstart](../_crosscutting/pa3-a/quickstart.md).

## Complexity Tracking

Rollback the list consumer while keeping B result and notice routes. Re-run B publication isolation and repeat behavior.
