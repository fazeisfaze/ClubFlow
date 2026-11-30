# Tasks: M03 — Campaign lifecycle

**Status** P7 draft · **Owner** A · **Reviewer** B · **Story** [US1](spec.md)\
**Inputs** [Specification](spec.md) · [Plan](plan.md) · [Checklist](checklists/requirements.md) · [Shared tasks](../_crosscutting/pa3-a/tasks.md)

Each task belongs to the named owner and reviewer unless stated otherwise. Map `A-M03-FR-001…003` to the corresponding `A-M03-AC-001…003`. Follow the plan's approved HTTP boundary or routing-only scope. Use the shared replay and evidence gates. Paths marked proposed are created by the corresponding test or implementation task.

## Phase 1 — Setup

- [ ] A-M03-T001 Verify that the contract and shared prerequisites are satisfied and record their actual references here. Dependencies: A-INT-T001 and A-INT-T005 and A-INT-T006. Gate: B reviews contract scope and compatibility. **Actual result** PENDING. **Commit** PENDING.

## Phase 2 — Foundational checks

- [ ] A-M03-T002 Capture known B behavior using `tests/pa3-mock.test.mjs` or the relevant existing production smoke in `scripts/`. Gate: the baseline test outcome is recorded as observed. Classify already-passing characterization without fabricating RED. Depends on A-M03-T001. **Actual result** PENDING. **Commit** PENDING.

## Phase 3 — User story 1 (P1)

- [ ] A-M03-T011 [US1] Provider RED. In proposed `tests/pa3-a-mock.test.mjs` add and run “campaign lifecycle persists a draft, publishes only valid data and advances demo milestones by campaign”. Expected missing behavior: the T005 provider can create/read campaigns but cannot publish or close them. Commit the observed behavioral RED under the provider gate. Depends on A-M03-T002. **Actual result** PENDING. **Commit** PENDING.
- [ ] A-M03-T012 [US1] Provider GREEN. In `mock/server.mjs`, Add campaign draft and publication handlers and demo milestone checks against the shared state. Keep B IDs accessible and update public discovery only on accepted publish. Gate: unchanged HTTP assertions pass. Depends on A-M03-T011. **Actual result** PENDING. **Commit** PENDING.
- [ ] A-M03-T021 [US1] Frontend RED. In proposed `scripts/check-pa3-a.mjs` add and run “Executive saves/previews a draft and sees invalid-publication errors with field retention”. Expected missing behavior: the migrated shell shows prerequisites and lacks API-backed draft editing/publication. Keep the browser assertion unchanged and record its failing run and separate commit. Depends on A-M03-T002, A-M03-T012. **Actual result** PENDING. **Commit** PENDING.
- [ ] A-M03-T022 [US1] Frontend GREEN. Update `client/src/features/pa3/CampaignEditor.jsx`, `client/src/features/pa3/routes.jsx` (new files are proposed in the plan). Wire the API-backed editor and preview and the two Executive demo milestones on their eligible campaign and schedule views. Pass the campaign ID explicitly. Gate: target browser scenario passes and B routes stay compatible. Depends on A-M03-T021. **Actual result** PENDING. **Commit** PENDING.

## Final phase — Refactor, verify and review

- [ ] A-M03-T031 Refactor the changed slice once GREEN. Run root test/build and applicable B and A preview checks in the [quickstart](../_crosscutting/pa3-a/quickstart.md), including the plan's negative and boundary coverage. Record the targeted commands, original RED reason, matching GREEN result, reviewer and genuine commits in this task file, proposed `checks/pa3-a-verification.md` and `AI-LOG.md`. Gate: named peer review of diffs, assertions and results. Depends on A-M03-T022. **Actual result** PENDING. **Commit** PENDING.

## Dependencies and execution order

Start after the shared contract gate and module prerequisites above. RED and GREEN are separate work and commits. Shared writers are serialized by boundary. This module assigns no parallel tasks. The view slice and its evidence close before the shared integrated verification.

Full positive publication through UI-created rows belongs to A-INT-T007 after A-M04-T031 and A-M05-T031. Provider tests create valid nested rows through the documented API. Component tests follow the shared Vitest/RTL prerequisite.

Lifecycle boundary coverage: reject publication while a prior selected window has not ended; reject an old confirmed campaign completion that would pass a newer active deadline; accept safe/no-op completion without moving backwards. Schedule.jsx owns the completion button adapter; verify it at A-INT-T012 after confirmation fixtures exist, with observed RED only if missing. Keep campaign close-action acceptance in the first lifecycle slice.
