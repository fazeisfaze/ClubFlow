# Tasks: M10 — Application submission

**Status** P7 draft · **Owner** A · **Reviewer** B · **Story** [US1](spec.md)\
**Inputs** [Specification](spec.md) · [Plan](plan.md) · [Checklist](checklists/requirements.md) · [Shared tasks](../_crosscutting/pa3-a/tasks.md)

Each task belongs to the named owner and reviewer unless stated otherwise. Map `A-M10-FR-001…003` to the corresponding `A-M10-AC-001…003`. Follow the plan's approved HTTP boundary or routing-only scope. Use the shared replay and evidence gates. Paths marked proposed are created by the corresponding test or implementation task.

## Phase 1 — Setup

- [ ] A-M10-T001 Verify that the contract and shared prerequisites are satisfied and record their actual references here. Dependencies: A-INT-T001 and A-M05-T012, A-M05-T022 and A-M11-T011. Gate: B reviews contract scope and compatibility. **Actual result** PENDING. **Commit** PENDING.

## Phase 2 — Foundational checks

- [ ] A-M10-T002 Capture known B behavior using `tests/pa3-mock.test.mjs` or the relevant existing production smoke in `scripts/`. Gate: the baseline test outcome is recorded as observed. Classify already-passing characterization without fabricating RED. Depends on A-M10-T001. **Actual result** PENDING. **Commit** PENDING.

## Phase 3 — User story 1 (P1)

- [ ] A-M10-T011 [US1] Provider RED. In proposed `tests/pa3-a-mock.test.mjs` add and run “two positions create independent applications; duplicate and closed attempts do not write”. Expected missing behavior: the mock has no submission endpoint or per-applicant/campaign/position uniqueness. Commit the observed behavioral RED under the provider gate. Depends on A-M10-T002. **Actual result** PENDING. **Commit** PENDING.
- [ ] A-M10-T012 [US1] Provider GREEN. In `mock/server.mjs`, Implement M10 validated multipart submit and M11 CV reference in one provider change after both RED cases. Scope slots to the campaign, create one application atomically and handle duplicate and closed errors. Gate: unchanged HTTP assertions pass. Depends on A-M10-T011 and A-M11-T011. **Actual result** PENDING. **Commit** PENDING.
- [ ] A-M10-T021 [US1] Frontend RED. In proposed `scripts/check-pa3-a.mjs` add and run “Apply through sign-in submits twice to different positions and preserves errors”. Expected missing behavior: the existing route is a handoff placeholder without a form or duplicate-to-dashboard behavior. Keep the browser assertion unchanged and record its failing run and separate commit. Depends on A-M10-T002, A-M10-T012, A-M11-T021 and A-M12-T022. **Actual result** PENDING. **Commit** PENDING.
- [ ] A-M10-T022 [US1] Frontend GREEN. Update proposed `client/src/features/pa3/Apply.jsx`, `client/src/features/pa3/ApplicationCvField.jsx` and `client/src/features/pa3/routes.jsx`. Use M01 with actual slots and multipart form inputs. Prevent repeat submit, preserve values and route success or duplicate to the owned record. Deliver the M11 labeled CV field in the same implementation commit after both RED runs. Gate: the two target browser scenarios pass and B routes stay compatible. Depends on A-M10-T021. **Actual result** PENDING. **Commit** PENDING.

## Final phase — Refactor, verify and review

- [ ] A-M10-T031 Refactor the changed slice once GREEN. Run root test/build and applicable B and A preview checks in the [quickstart](../_crosscutting/pa3-a/quickstart.md), including the plan's negative and boundary coverage. Record the targeted commands, original RED reason, matching GREEN result, reviewer and genuine commits in this task file, proposed `checks/pa3-a-verification.md` and `AI-LOG.md`. Gate: named peer review of diffs, assertions and results. Depends on A-M10-T022. **Actual result** PENDING. **Commit** PENDING.

## Dependencies and execution order

Start after the shared contract gate and module prerequisites above. RED and GREEN are separate work and commits. Shared writers are serialized by boundary. This module assigns no parallel tasks. The view slice and its evidence close before the shared integrated verification.

T011/T012 cover direct new submission to a superseded date-open campaign, unchanged state on 409 and existing duplicate precedence.
