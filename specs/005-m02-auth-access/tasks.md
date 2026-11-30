# Tasks: M02 — Sign-in and access

**Status** P7 draft · **Owner** A · **Reviewer** B · **Story** [US1](spec.md)\
**Inputs** [Specification](spec.md) · [Plan](plan.md) · [Checklist](checklists/requirements.md) · [Shared tasks](../_crosscutting/pa3-a/tasks.md)

Each task belongs to the named owner and reviewer unless stated otherwise. Map `A-M02-FR-001…003` to the corresponding `A-M02-AC-001…003`. Follow the plan's approved HTTP boundary or routing-only scope. Use the shared replay and evidence gates. Paths marked proposed are created by the corresponding test or implementation task.

## Phase 1 — Setup

- [ ] A-M02-T001 Verify that the contract and shared prerequisites are satisfied and record their actual references here. Dependencies: A-INT-T001 and A-M00-T022. Gate: B reviews contract scope and compatibility. **Actual result** PENDING. **Commit** PENDING.

## Phase 2 — Foundational checks

- [ ] A-M02-T002 Capture known B behavior using `tests/pa3-mock.test.mjs` or the relevant existing production smoke in `scripts/`. Gate: the baseline test outcome is recorded as observed. Classify already-passing characterization without fabricating RED. Depends on A-M02-T001. **Actual result** PENDING. **Commit** PENDING.

## Phase 3 — User story 1 (P1)

- [ ] A-M02-T021 [US1] Frontend RED. In proposed `scripts/check-pa3-a.mjs` add and run “sign-in returns by role and clears private data on logout or invalid token”. Expected missing behavior: session ownership lives in Workspace and protected 401 cannot clear private state across the active route tree. Keep the browser assertion unchanged and record its failing run and separate commit. Depends on A-M02-T002. **Actual result** PENDING. **Commit** PENDING.
- [ ] A-M02-T022 [US1] Frontend GREEN. Update `client/src/features/pa3/AuthProvider.jsx`, `client/src/features/pa3/routes.jsx`, `client/src/features/pa3/Workspace.jsx` (new files are proposed in the plan). Replace Workspace session storage ownership with the shared tab provider. Wire safe return handling, login feedback and M01 protected 401 recovery. Preserve valid-token Retry. Gate: target browser scenario passes and B routes stay compatible. Depends on A-M02-T021. **Actual result** PENDING. **Commit** PENDING.

## Final phase — Refactor, verify and review

- [ ] A-M02-T031 Refactor the changed slice once GREEN. Run root test/build and applicable B and A preview checks in the [quickstart](../_crosscutting/pa3-a/quickstart.md), including the plan's negative and boundary coverage. Record the targeted commands, original RED reason, matching GREEN result, reviewer and genuine commits in this task file, proposed `checks/pa3-a-verification.md` and `AI-LOG.md`. Gate: named peer review of diffs, assertions and results. Depends on A-M02-T022. **Actual result** PENDING. **Commit** PENDING.

## Dependencies and execution order

Start after the shared contract gate and module prerequisites above. RED and GREEN are separate work and commits. Shared writers are serialized by boundary. This module assigns no parallel tasks. The view slice and its evidence close before the shared integrated verification.

P8 refinement: T021/T022 inspect signed-in public requests for the session Bearer header through M01 and retain anonymous reads. Follow shared component tooling prerequisites.
