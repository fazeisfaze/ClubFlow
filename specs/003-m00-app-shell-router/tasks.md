# Tasks: M00 — App shell and routing

**Status** P7 draft · **Owner** A · **Reviewer** B · **Story** [US1](spec.md)\
**Inputs** [Specification](spec.md) · [Plan](plan.md) · [Checklist](checklists/requirements.md) · [Shared tasks](../_crosscutting/pa3-a/tasks.md)

Each task belongs to the named owner and reviewer unless stated otherwise. Map `A-M00-FR-001…003` to the corresponding `A-M00-AC-001…003`. Follow the plan's approved HTTP boundary or routing-only scope. Use the shared replay and evidence gates. Paths marked proposed are created by the corresponding test or implementation task.

## Phase 1 — Setup

- [ ] A-M00-T001 Verify that the contract and shared prerequisites are satisfied and record their actual references here. Dependencies: A-INT-T001 and A-INT-T002. Gate: B reviews contract scope and compatibility. **Actual result** PENDING. **Commit** PENDING.

## Phase 2 — Foundational checks

- [ ] A-M00-T002 Capture known B behavior using `tests/pa3-mock.test.mjs` or the relevant existing production smoke in `scripts/`. Gate: the baseline test outcome is recorded as observed. Classify already-passing characterization without fabricating RED. Depends on A-M00-T001. **Actual result** PENDING. **Commit** PENDING.

## Phase 3 — User story 1 (P1)

- [ ] A-M00-T021 [US1] Frontend RED. In proposed `scripts/check-pa3-a.mjs` add and run “route navigation preserves seeded paths, Back and a real 404”. Expected missing behavior: an unknown hash falls back to the legacy campaign. Keep the browser assertion unchanged and record its failing run and separate commit. Depends on A-M00-T002. **Actual result** PENDING. **Commit** PENDING.
- [ ] A-M00-T022 [US1] Frontend GREEN. Update `client/src/App.jsx`, `client/src/features/pa3/routes.jsx`, `client/src/features/pa3/Workspace.jsx` (new files are proposed in the plan). Wire HashRouter and the route table. Preserve B shell behavior through a session adapter until M02 takes ownership. Keep compatibility aliases, scope campaign links and render an explicit 404. Gate: target browser scenario passes and B routes stay compatible. Depends on A-M00-T021. **Actual result** PENDING. **Commit** PENDING.

## Final phase — Refactor, verify and review

- [ ] A-M00-T031 Refactor the changed slice once GREEN. Run root test/build and applicable B and A preview checks in the [quickstart](../_crosscutting/pa3-a/quickstart.md), including the plan's negative and boundary coverage. Record the targeted commands, original RED reason, matching GREEN result, reviewer and genuine commits in this task file, proposed `checks/pa3-a-verification.md` and `AI-LOG.md`. Gate: named peer review of diffs, assertions and results. Depends on A-M00-T022. **Actual result** PENDING. **Commit** PENDING.

## Dependencies and execution order

Start after the shared contract gate and module prerequisites above. RED and GREEN are separate work and commits. Shared writers are serialized by boundary. This module assigns no parallel tasks. The view slice and its evidence close before the shared integrated verification.

Unavailable A views show prerequisites during shell migration. Final Executive aliases and removal of PA2 business state are tested at A-INT-T010 after A views exist; T031 does not claim that final acceptance.

Fresh-review correction: T001 verifies dependency and lockfile approval before edits. T021/T022 also migrate `scripts/browser-check.mjs` with a running mock, login/guard coverage and tracked interim prerequisites. Preserve prior coverage and historical evidence; final actual-view alias assertions land with owners and T010. Root CI browser checks remain enabled, and T006 verifies this staged migration.
