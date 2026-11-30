# Implementation Plan: M00 — App shell and routing

**Date** 2026-11-30 · **Spec** [M00](spec.md) · **Status** P6 review draft · **Owner** Member A · **Reviewer** Member B

## Summary

Map existing hashes into one HashRouter and keep B views behind role-aware adapters. The requirement and acceptance pairs are `A-M00-FR-001…003` and `A-M00-AC-001…003`. Use the [shared acceptance requirements](../PA3-member-A.md#shared-requirements-and-acceptance) and the [integration plan](../_crosscutting/pa3-a/plan.md).

## Technical Context

- **Runtime and scope** — Node 24 for the Node-only mock and tests. React, Vite and local Tailwind for the static browser build. PA3 only.
- **Dependencies** — M02, B feature views, reviewed router dependency
- **HTTP boundary** — N/A for routing. M01 transports data used by selected views.
- **Data and owner** — Router owns path, query and Back behavior. M02 supplies the identity. Keep explicit campaign context in Executive links and retain the seeded fallback on legacy aliases.
- **Quality target** — Work from the production build at 360, 768 and 1280 px. Test allowed and denied roles and normal, slow, error and empty screens where the module reads data.

## Constitution Check

P3 requirements and the P5 direction have requester approval. The contract-only change needs peer review and a staging commit before dependent provider or consumer work. Use the API as the source of business data. Write and run the behavioral RED first. Record a baseline-passing characterization as such, preserve passing B assertions and verify the resulting work against the approved contract.

## Project Structure

### Documentation

Use [spec.md](spec.md), [requirements checklist](checklists/requirements.md), [shared P4 decisions](../_crosscutting/pa3-a/research.md) and the canonical [contract inventory](../../docs/api/README.md).

### Source Code

- **Reuse** — `client/src/App.jsx`, `client/src/main.jsx`, `client/src/features/pa3/Workspace.jsx`, and `client/src/features/public-campaign/PublicCampaign.jsx`.
- **Proposed changes** — `client/src/features/pa3/routes.jsx` for route declarations and guards. Adapt Workspace into rendering/navigation only..
- **UI and data states** — Public, sign-in, Apply, compatibility aliases and B routes from the shared route table. Match known routes before auth redirect. Show real 404 for unknown hashes, role denial for known restricted views and resource prerequisites where applicable.
- **Provider and fixture behavior** — The provider remains unchanged for this module. Use B direct-entry seed and the new campaign after publication.

## Verification and delivery

1. **RED first** — Open protected direct links and the Apply return query, then reload, use Back and test wrong role and an unknown hash. RED because manual route matching falls back on unknown top-level hashes and does not give all required API-backed destinations.
2. **GREEN boundary** — Map existing hashes into one HashRouter and keep B views behind role-aware adapters. Keep implementation within the paths above and re-run unchanged target assertions.
3. **Positive, negative and boundary coverage** — Positive direct-entry cases for all B links and compatibility aliases. Negative unsupported resource and cross-role queries. Check one title/h1 at every target width.
4. **Commands and evidence** — Run the relevant unit/HTTP tests through root `npm test` and use `node --test tests/pa3-mock.test.mjs` for existing B coverage on the replay-capable revision. Run `npm run lint`, `npm run format:check`, `npm run build` and the applicable production preview smoke. Add HTTP scenarios to proposed `tests/pa3-a-mock.test.mjs` or browser scenarios to proposed `scripts/check-pa3-a.mjs` under the single-writer policy. Record actual RED/GREEN commands, outputs and review evidence in the later `tasks.md`, `checks/pa3-a-verification.md` and `AI-LOG.md`. See [Quickstart](../_crosscutting/pa3-a/quickstart.md).

## Complexity Tracking

Roll back the router/adapters as a single slice and keep original B smoke checks as the compatibility baseline.

## Explicit campaign route selection

Campaign-scoped routes without campaignId resolve the current discoverable campaign (the seed at startup, the new campaign after publication). Explicit campaignId always preserves its own scope; historical B links use `?campaignId=recruitment-2026`. If discovery is empty, show prerequisites rather than a silent seed fallback. This rule replaces any earlier implicit seeded fallback wording. Resource-ID routes continue to resolve their actual owning campaign. T007 verifies both scopes after publication.
