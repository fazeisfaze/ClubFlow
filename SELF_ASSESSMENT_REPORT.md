# Self-assessment — PA#3 React Front End, CSC13008 ClubFlow

- 24121705 — Huynh Thanh Phuc
- 24127120 — Nguyen Diep Than

**Claimed total: 92 / 100.** This is the team's evidence-based submission claim. The lecturer's result is determined by the rubric and grading run.

| Criterion | Maximum | Claimed | Evidence |
| --- | ---: | ---: | --- |
| 1. Whole main flow in React | 25 | 24 | The [new-campaign walkthrough](scripts/check-pa3-a-campaign.mjs) creates two applications, rejects one, confirms the other's schedule and publishes its assessed result. The [seeded walkthrough](scripts/check-pa3.mjs) exercises the A01/A02 and A04 repair and independent publication flow. |
| 2. Routing, sign-in and shared state | 10 | 10 | The [route check](scripts/browser-check.mjs) verifies direct aliases, reload, Back and role denial. [Component tests](client/src/features/pa3/workflow.client.test.jsx) cover safe Apply return, authenticated reads and session clearing. |
| 3. API data and states | 10 | 9 | The [mode checks](scripts/check-pa3.mjs) verify loading, empty results and same-session Retry after a restart. [Transport tests](tests/api-transport.test.mjs) exercise multipart, binary and retry behavior. Mode coverage is sampled across screens. |
| 4. Forms | 10 | 9 | The [walkthrough](scripts/check-pa3-a-campaign.mjs) checks campaign publication errors, duplicate application handoff, invalid PDF and a closed submission with fields retained. The [component tests](client/src/features/pa3/workflow.client.test.jsx) check word and file size limits and inline API errors. Seeded tests cover schedule validation and retained values. |
| 5. Contract and mock | 15 | 15 | [Contract index](docs/api/README.md), [Node mock](mock/server.mjs) and [HTTP replay](tests/pa3-mock.test.mjs). All 44 examples and the separate 22 original Member B examples passed. The Member A contract is in commit ba182b3, before its provider and consumer work. |
| 6. Responsive, semantic and valid | 5 | 5 | [Integrated verification](checks/pa3-integrated-verification.md) records the 360, 768 and 1280 px captures, 44 px target checks, single h1 assertions and Nu results. |
| 7. Brief and rules file | 10 | 8 | The [brief](brief.md) preserves available prompt excerpts and the verbatim integration request. The [rules](AGENTS.md) cover the stack, contract and completion checks. Earlier prompt history has gaps. |
| 8. AI log | 10 | 8 | The [AI log](AI-LOG.md#pa3) records work, test failures and fixes with actual runs and commits. Some historical requests and corrective exchanges lack complete verbatim evidence. |
| 9. Commit history | 5 | 4 | The history contains separate contract, provider, UI, verification and build commits. Some earlier assistant requests have no pre-request checkpoint. |
| **Total** | **100** | **92** | 24 + 10 + 9 + 9 + 15 + 5 + 8 + 8 + 4. |

## Remaining limitations

The PA3 mock uses fictional accounts, a shared demo clock and temporary data.
CV validation uses file indicators and the download serves a fictional PDF.
A mock restart resets all business data and preserves demo token validity.
The report claims the recorded local verification. It leaves external marking
and any later merge or release decision to the team and course staff.
