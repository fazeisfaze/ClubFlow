# Tasks: M13 — Review list and statistics

**Status** P7 draft · **Owner** A · **Reviewer** B · **Story** [US1](spec.md)\
**Inputs** [Specification](spec.md) · [Plan](plan.md) · [Checklist](checklists/requirements.md) · [Shared tasks](../_crosscutting/pa3-a/tasks.md)

Each task belongs to the named owner and reviewer unless stated otherwise. Map `A-M13-FR-001…003` to the corresponding `A-M13-AC-001…003`. Follow the plan's approved HTTP boundary or routing-only scope. Use the shared replay and evidence gates. Paths marked proposed are created by the corresponding test or implementation task.

## Phase 1 — Setup

- [ ] A-M13-T001 Verify that the contract and shared prerequisites are satisfied and record their actual references here. Dependencies: A-INT-T001 and A-M10-T012. Gate: B reviews contract scope and compatibility. **Actual result** PENDING. **Commit** PENDING.

## Phase 2 — Foundational checks

- [ ] A-M13-T002 Capture known B behavior using `tests/pa3-mock.test.mjs` or the relevant existing production smoke in `scripts/`. Gate: the baseline test outcome is recorded as observed. Classify already-passing characterization without fabricating RED. Depends on A-M13-T001. **Actual result** PENDING. **Commit** PENDING.

## Phase 3 — User story 1 (P1)

- [ ] A-M13-T011 [US1] Provider RED. In proposed `tests/pa3-a-mock.test.mjs` add and run “review composes campaign totals and ordered page with zero-match counts”. Expected missing behavior: no Executive review endpoint derives counts or applies filters before pagination. Commit the observed behavioral RED under the provider gate. Depends on A-M13-T002. **Actual result** PENDING. **Commit** PENDING.
- [ ] A-M13-T012 [US1] Provider GREEN. In `mock/server.mjs`, Add the review query, stable ties, campaign totals and filtered counts. Expose a reusable selection for the distinct review CSV. Gate: unchanged HTTP assertions pass. Depends on A-M13-T011. **Actual result** PENDING. **Commit** PENDING.
- [ ] A-M13-T021 [US1] Frontend RED. In proposed `scripts/check-pa3-a.mjs` add and run “newest search wins and the selected filter and page survive late responses”. Expected missing behavior: the old review is local data and cannot issue/cancel the planned API query. M14 verifies drawer closure later. Keep the browser assertion unchanged and record its failing run and separate commit. Depends on A-M13-T002, A-M13-T012. **Actual result** PENDING. **Commit** PENDING.
- [ ] A-M13-T022 [US1] Frontend GREEN. Update `client/src/features/pa3/Review.jsx`, `client/src/features/pa3/shared.jsx` (new files are proposed in the plan). Build the API-backed list and query state. Debounce/cancel old reads, preserve filters on drawer close and refresh counts after accepted writes. Gate: target browser scenario passes and B routes stay compatible. Depends on A-M13-T021. **Actual result** PENDING. **Commit** PENDING.

## Final phase — Refactor, verify and review

- [ ] A-M13-T031 Refactor the changed slice once GREEN. Run root test/build and applicable B and A preview checks in the [quickstart](../_crosscutting/pa3-a/quickstart.md), including the plan's negative and boundary coverage. Record the targeted commands, original RED reason, matching GREEN result, reviewer and genuine commits in this task file, proposed `checks/pa3-a-verification.md` and `AI-LOG.md`. Gate: named peer review of diffs, assertions and results. Depends on A-M13-T022. **Actual result** PENDING. **Commit** PENDING.

## Dependencies and execution order

Start after the shared contract gate and module prerequisites above. RED and GREEN are separate work and commits. Shared writers are serialized by boundary. This module assigns no parallel tasks. The view slice and its evidence close before the shared integrated verification.

P8 refinement: T011/T012 and T021/T022 cover one owner with two positions: total=2, uniqueApplicants=1 before filters, empty counts and no owner-ID disclosure. Follow shared component tooling prerequisites.
