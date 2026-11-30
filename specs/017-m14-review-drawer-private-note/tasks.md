# Tasks: M14 — Review drawer and private note

**Status** P7 draft · **Owner** A · **Reviewer** B · **Story** [US1](spec.md)\
**Inputs** [Specification](spec.md) · [Plan](plan.md) · [Checklist](checklists/requirements.md) · [Shared tasks](../_crosscutting/pa3-a/tasks.md)

Each task belongs to the named owner and reviewer unless stated otherwise. Map `A-M14-FR-001…003` to the corresponding `A-M14-AC-001…003`. Follow the plan's approved HTTP boundary or routing-only scope. Use the shared replay and evidence gates. Paths marked proposed are created by the corresponding test or implementation task.

## Phase 1 — Setup

- [ ] A-M14-T001 Verify that the contract and shared prerequisites are satisfied and record their actual references here. Dependencies: A-INT-T001 and A-M13-T012 and A-M13-T022. Gate: B reviews contract scope and compatibility. **Actual result** PENDING. **Commit** PENDING.

## Phase 2 — Foundational checks

- [ ] A-M14-T002 Capture known B behavior using `tests/pa3-mock.test.mjs` or the relevant existing production smoke in `scripts/`. Gate: the baseline test outcome is recorded as observed. Classify already-passing characterization without fabricating RED. Depends on A-M14-T001. **Actual result** PENDING. **Commit** PENDING.

## Phase 3 — User story 1 (P1)

- [ ] A-M14-T011 [US1] Provider RED. In proposed `tests/pa3-a-mock.test.mjs` add and run “Executive note changes one application and is hidden from other roles”. Expected missing behavior: the list slice has no detail/note handler scoped to the individual application. Commit the observed behavioral RED under the provider gate. Depends on A-M14-T002. **Actual result** PENDING. **Commit** PENDING.
- [ ] A-M14-T012 [US1] Provider GREEN. In `mock/server.mjs`, Add Executive detail and note handlers with relevant 400/403/404/409 behavior. Keep notes out of all other projections. Gate: unchanged HTTP assertions pass. Depends on A-M14-T011. **Actual result** PENDING. **Commit** PENDING.
- [ ] A-M14-T021 [US1] Frontend RED. In proposed `scripts/check-pa3-a.mjs` add and run “drawer supports keyboard and retains notes and list query after save error”. Expected missing behavior: the list slice has no accessible drawer or private note save. Keep the browser assertion unchanged and record its failing run and separate commit. Depends on A-M14-T002, A-M14-T012. **Actual result** PENDING. **Commit** PENDING.
- [ ] A-M14-T022 [US1] Frontend GREEN. Update `client/src/features/pa3/ReviewDrawer.jsx`, `client/src/features/pa3/Review.jsx` (new files are proposed in the plan). Wire detail, protected CV and note form. Keep list and drawer readable at each width and restore focus on close. Gate: target browser scenario passes and B routes stay compatible. Depends on A-M14-T021. **Actual result** PENDING. **Commit** PENDING.

## Final phase — Refactor, verify and review

- [ ] A-M14-T031 Refactor the changed slice once GREEN. Run root test/build and applicable B and A preview checks in the [quickstart](../_crosscutting/pa3-a/quickstart.md), including the plan's negative and boundary coverage. Record the targeted commands, original RED reason, matching GREEN result, reviewer and genuine commits in this task file, proposed `checks/pa3-a-verification.md` and `AI-LOG.md`. Gate: named peer review of diffs, assertions and results. Depends on A-M14-T022. **Actual result** PENDING. **Commit** PENDING.

## Dependencies and execution order

Start after the shared contract gate and module prerequisites above. RED and GREEN are separate work and commits. Shared writers are serialized by boundary. This module assigns no parallel tasks. The view slice and its evidence close before the shared integrated verification.
