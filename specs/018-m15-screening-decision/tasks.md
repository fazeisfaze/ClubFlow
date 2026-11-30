# Tasks: M15 — Screening decision

**Status** P7 draft · **Owner** A · **Reviewer** B · **Story** [US1](spec.md)\
**Inputs** [Specification](spec.md) · [Plan](plan.md) · [Checklist](checklists/requirements.md) · [Shared tasks](../_crosscutting/pa3-a/tasks.md)

Each task belongs to the named owner and reviewer unless stated otherwise. Map `A-M15-FR-001…003` to the corresponding `A-M15-AC-001…003`. Follow the plan's approved HTTP boundary or routing-only scope. Use the shared replay and evidence gates. Paths marked proposed are created by the corresponding test or implementation task.

## Phase 1 — Setup

- [ ] A-M15-T001 Verify that the contract and shared prerequisites are satisfied and record their actual references here. Dependencies: A-INT-T001 and A-M14-T012. Gate: B reviews contract scope and compatibility. **Actual result** PENDING. **Commit** PENDING.

## Phase 2 — Foundational checks

- [ ] A-M15-T002 Capture known B behavior using `tests/pa3-mock.test.mjs` or the relevant existing production smoke in `scripts/`. Gate: the baseline test outcome is recorded as observed. Classify already-passing characterization without fabricating RED. Depends on A-M15-T001. **Actual result** PENDING. **Commit** PENDING.

## Phase 3 — User story 1 (P1)

- [ ] A-M15-T011 [US1] Provider RED. In proposed `tests/pa3-a-mock.test.mjs` add and run “screen one application and reject a stale or confirmed schedule write”. Expected missing behavior: application screening has no new API mutation or invalidation tied to the relevant revision. Commit the observed behavioral RED under the provider gate. Depends on A-M15-T002. **Actual result** PENDING. **Commit** PENDING.
- [ ] A-M15-T012 [US1] Provider GREEN. In `mock/server.mjs` and `mock/schedule.mjs`, Implement per-ID decision, unchanged sibling and note semantics, shortlist-driven draft invalidation and confirmed write refusal. Preserve B's confirmation guard. Gate: unchanged HTTP assertions pass. Depends on A-M15-T011. **Actual result** PENDING. **Commit** PENDING.
- [ ] A-M15-T021 [US1] Frontend RED. In proposed `scripts/check-pa3-a.mjs` add and run “Shortlist or Reject refreshes only the chosen row and handoff to scheduling”. Expected missing behavior: the integrated review drawer has no independent screening action. Keep the browser assertion unchanged and record its failing run and separate commit. Depends on A-M15-T002, A-M15-T012, A-M14-T022. **Actual result** PENDING. **Commit** PENDING.
- [ ] A-M15-T022 [US1] Frontend GREEN. Update `client/src/features/pa3/ReviewDrawer.jsx`, `client/src/features/pa3/Review.jsx`, `client/src/features/pa3/Schedule.jsx` (new files are proposed in the plan). Wire screening and refresh from the response. Preserve selection and explain stale or locked results. Ensure only shortlisted applications pass into B schedule. Gate: target browser scenario passes and B routes stay compatible. Depends on A-M15-T021. **Actual result** PENDING. **Commit** PENDING.

## Final phase — Refactor, verify and review

- [ ] A-M15-T031 Refactor the changed slice once GREEN. Run root test/build and applicable B and A preview checks in the [quickstart](../_crosscutting/pa3-a/quickstart.md), including the plan's negative and boundary coverage. Record the targeted commands, original RED reason, matching GREEN result, reviewer and genuine commits in this task file, proposed `checks/pa3-a-verification.md` and `AI-LOG.md`. Gate: named peer review of diffs, assertions and results. Depends on A-M15-T022. **Actual result** PENDING. **Commit** PENDING.

## Dependencies and execution order

Start after the shared contract gate and module prerequisites above. RED and GREEN are separate work and commits. Shared writers are serialized by boundary. This module assigns no parallel tasks. The view slice and its evidence close before the shared integrated verification.
