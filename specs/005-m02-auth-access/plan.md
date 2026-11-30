# Implementation Plan: M02 — Sign-in and access

**Date** 2026-11-30 · **Spec** [M02](spec.md) · **Status** P6 review draft · **Owner** Member A · **Reviewer** Member B

## Summary

Move the demo session from Workspace to one provider and use M01 for protected requests. The requirement and acceptance pairs are `A-M02-FR-001…003` and `A-M02-AC-001…003`. Use the [shared acceptance requirements](../PA3-member-A.md#shared-requirements-and-acceptance) and the [integration plan](../_crosscutting/pa3-a/plan.md).

## Technical Context

- **Runtime and scope** — Node 24 for the Node-only mock and tests. React, Vite and local Tailwind for the static browser build. PA3 only.
- **Dependencies** — M00 provides routes. M01 supplies request transport. Existing demo token behavior is fixed B input.
- **HTTP boundary** — [01-auth](../../docs/api/01-auth.md) · POST `/api/auth/login`. No additional login endpoint.
- **Data and owner** — One tab-scoped session owns the contract token and user. Persist that record in sessionStorage. On logout or protected 401 invalidate pending reads and clear private state.
- **Quality target** — Work from the production build at 360, 768 and 1280 px. Test allowed and denied roles and normal, slow, error and empty screens where the module reads data.

## Constitution Check

P3 requirements and the P5 direction have requester approval. The contract-only change needs peer review and a staging commit before dependent provider or consumer work. Use the API as the source of business data. Write and run the behavioral RED first. Record a baseline-passing characterization as such, preserve passing B assertions and verify the resulting work against the approved contract.

## Project Structure

### Documentation

Use [spec.md](spec.md), [requirements checklist](checklists/requirements.md), [shared P4 decisions](../_crosscutting/pa3-a/research.md) and the canonical [contract inventory](../../docs/api/README.md).

### Source Code

- **Reuse** — `client/src/features/pa3/Workspace.jsx` and `client/src/lib/api/request.mjs`.
- **Proposed changes** — `client/src/features/pa3/AuthProvider.jsx` and explicit integration with `routes.jsx`. Adopt existing labels and form feedback from `shared.jsx`..
- **UI and data states** — Sign-in and role home, associated 400/401 feedback, safe internal role-matched return, sign-out and restored tab identity. Valid 500 Retry retains the token.
- **Provider and fixture behavior** — Existing fixture issues stable demo tokens across restart. Use all six demo accounts across the full matrix and keep their browser contexts independent.

## Verification and delivery

1. **RED first** — Exercise sign-in then a stale read after logout and a protected 401 from an invalid token. RED because current Workspace owns its session and there is no shared invalid-session handling across A/B.
2. **GREEN boundary** — Move the demo session from Workspace to one provider and use M01 for protected requests. Keep implementation within the paths above and re-run unchanged target assertions.
3. **Positive, negative and boundary coverage** — Bad credentials, disallowed return, separate tabs, no previous-user flash, same-session Retry and exactly one Bearer auth mechanism.
4. **Commands and evidence** — Run the relevant unit/HTTP tests through root `npm test` and use `node --test tests/pa3-mock.test.mjs` for existing B coverage on the replay-capable revision. Run `npm run lint`, `npm run format:check`, `npm run build` and the applicable production preview smoke. Add HTTP scenarios to proposed `tests/pa3-a-mock.test.mjs` or browser scenarios to proposed `scripts/check-pa3-a.mjs` under the single-writer policy. Record actual RED/GREEN commands, outputs and review evidence in the later `tasks.md`, `checks/pa3-a-verification.md` and `AI-LOG.md`. See [Quickstart](../_crosscutting/pa3-a/quickstart.md).

## Complexity Tracking

Revert the provider and route wiring together. Re-run B sign-in/role and mode-restart cases.
