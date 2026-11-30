# Tasks: M05 — Positions and quotas

**Status** P7 draft · **Owner** A · **Reviewer** B · **Story** [US1](spec.md)\
**Inputs** [Specification](spec.md) · [Plan](plan.md) · [Checklist](checklists/requirements.md) · [Shared tasks](../_crosscutting/pa3-a/tasks.md)

Each task belongs to the named owner and reviewer unless stated otherwise. Map `A-M05-FR-001…003` to the corresponding `A-M05-AC-001…003`. Follow the plan's approved HTTP boundary or routing-only scope. Use the shared replay and evidence gates. Paths marked proposed are created by the corresponding test or implementation task.

## Phase 1 — Setup

- [ ] A-M05-T001 Verify that the contract and shared prerequisites are satisfied and record their actual references here. Dependencies: A-INT-T001 and A-M04-T012 and A-M04-T022. Gate: B reviews contract scope and compatibility. **Actual result** PENDING. **Commit** PENDING.

## Phase 2 — Foundational checks

- [ ] A-M05-T002 Capture known B behavior using `tests/pa3-mock.test.mjs` or the relevant existing production smoke in `scripts/`. Gate: the baseline test outcome is recorded as observed. Classify already-passing characterization without fabricating RED. Depends on A-M05-T001. **Actual result** PENDING. **Commit** PENDING.

## Phase 3 — User story 1 (P1)

- [ ] A-M05-T011 [US1] Provider RED. In proposed `tests/pa3-a-mock.test.mjs` add and run “publish rejects fractional, zero or above-limit quota and preserves valid position IDs”. Expected missing behavior: the draft editor slice lacks complete position limits and stable nested position validation. Commit the observed behavioral RED under the provider gate. Depends on A-M05-T002. **Actual result** PENDING. **Commit** PENDING.
- [ ] A-M05-T012 [US1] Provider GREEN. In `mock/server.mjs`, Apply position-specific validation and reference rules. Ensure published DTOs and setup see the same persisted position ID. Gate: unchanged HTTP assertions pass. Depends on A-M05-T011. **Actual result** PENDING. **Commit** PENDING.
- [ ] A-M05-T021 [US1] Frontend RED. In proposed `scripts/check-pa3-a.mjs` add and run “add and remove positions, correct a publish error and use the same public Apply ID”. Expected missing behavior: the draft only exposes the preceding campaign and department slice without position row forms. Keep the browser assertion unchanged and record its failing run and separate commit. Depends on A-M05-T002, A-M05-T012. **Actual result** PENDING. **Commit** PENDING.
- [ ] A-M05-T022 [US1] Frontend GREEN. Update `client/src/features/pa3/CampaignEditor.jsx`, `client/src/features/public-campaign/PublicCampaign.jsx`, `client/src/features/pa3/Setup.jsx` (new files are proposed in the plan). Wire position fields, quotas and associated API messages, then verify public Apply and setup selection use the saved position ID. Gate: target browser scenario passes and B routes stay compatible. Depends on A-M05-T021. **Actual result** PENDING. **Commit** PENDING.

## Final phase — Refactor, verify and review

- [ ] A-M05-T031 Refactor the changed slice once GREEN. Run root test/build and applicable B and A preview checks in the [quickstart](../_crosscutting/pa3-a/quickstart.md), including the plan's negative and boundary coverage. Record the targeted commands, original RED reason, matching GREEN result, reviewer and genuine commits in this task file, proposed `checks/pa3-a-verification.md` and `AI-LOG.md`. Gate: named peer review of diffs, assertions and results. Depends on A-M05-T022. **Actual result** PENDING. **Commit** PENDING.

## Dependencies and execution order

Start after the shared contract gate and module prerequisites above. RED and GREEN are separate work and commits. Shared writers are serialized by boundary. This module assigns no parallel tasks. The view slice and its evidence close before the shared integrated verification.
