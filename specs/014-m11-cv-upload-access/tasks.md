# Tasks: M11 — CV selection and access

**Status** P7 draft · **Owner** A · **Reviewer** B · **Story** [US1](spec.md)\
**Inputs** [Specification](spec.md) · [Plan](plan.md) · [Checklist](checklists/requirements.md) · [Shared tasks](../_crosscutting/pa3-a/tasks.md)

Each task belongs to the named owner and reviewer unless stated otherwise. Map `A-M11-FR-001…003` to the corresponding `A-M11-AC-001…003`. Follow the plan's approved HTTP boundary or routing-only scope. Use the shared replay and evidence gates. Paths marked proposed are created by the corresponding test or implementation task.

## Phase 1 — Setup

- [ ] A-M11-T001 Verify that the contract and shared prerequisites are satisfied and record their actual references here. Dependencies: A-INT-T001 and A-M05-T012 and A-M05-T022. Gate: B reviews contract scope and compatibility. **Actual result** PENDING. **Commit** PENDING.

## Phase 2 — Foundational checks

- [ ] A-M11-T002 Capture known B behavior using `tests/pa3-mock.test.mjs` or the relevant existing production smoke in `scripts/`. Gate: the baseline test outcome is recorded as observed. Classify already-passing characterization without fabricating RED. Depends on A-M11-T001. **Actual result** PENDING. **Commit** PENDING.

## Phase 3 — User story 1 (P1)

- [ ] A-M11-T011 [US1] Provider RED. In proposed `tests/pa3-a-mock.test.mjs` add and run “accepted fictional PDF attaches to its own record, file limit-plus-one changes nothing”. Expected missing behavior: the protected reader works on B fixtures but new application attachments cannot be submitted. Commit the observed behavioral RED under the provider gate. Depends on A-M11-T002. **Actual result** PENDING. **Commit** PENDING.
- [ ] A-M11-T012 [US1] Provider GREEN. Use the shared change in `mock/server.mjs` from A-M10-T012. The M10 provider commit also implements the CV boundary/reference behavior. Preserve tests for exact limits and B ownership. Gate: unchanged HTTP assertions pass. Depends on A-M11-T011 and A-M10-T012. **Actual result** PENDING. **Commit** PENDING.
- [ ] A-M11-T021 [US1] Frontend RED. In proposed `scripts/check-pa3-a.mjs` add and run “file controls reject bad MIME/oversize before send and preserve valid selection on other errors”. Expected missing behavior: the Apply placeholder has no labeled CV field or preflight limits. Keep the browser assertion unchanged and record its failing run and separate commit. Depends on A-M11-T002. **Actual result** PENDING. **Commit** PENDING.
- [ ] A-M11-T022 [US1] Frontend GREEN verification. Use the proposed `client/src/features/pa3/ApplicationCvField.jsx` from A-M10-T022. Verify its error association, 5,000,000-byte boundary and B protected blob behavior in `client/src/features/pa3/Interviews.jsx`. Gate: the unchanged M11 browser assertion passes with the shared implementation commit. Depends on A-M11-T021 and A-M10-T022. **Actual result** PENDING. **Commit** PENDING.

## Final phase — Refactor, verify and review

- [ ] A-M11-T031 Refactor the changed slice once GREEN. Run root test/build and applicable B and A preview checks in the [quickstart](../_crosscutting/pa3-a/quickstart.md), including the plan's negative and boundary coverage. Record the targeted commands, original RED reason, matching GREEN result, reviewer and genuine commits in this task file, proposed `checks/pa3-a-verification.md` and `AI-LOG.md`. Gate: named peer review of diffs, assertions and results. Depends on A-M11-T022, A-M10-T022 and A-M11-T012. **Actual result** PENDING. **Commit** PENDING.

## Dependencies and execution order

Start after the shared contract gate and module prerequisites above. RED and GREEN are separate work and commits. Shared writers are serialized by boundary. This module assigns no parallel tasks. The view slice and its evidence close before the shared integrated verification.
