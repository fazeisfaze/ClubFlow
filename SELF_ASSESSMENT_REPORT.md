# Self-assessment — PA#3 React Front End, CSC13008 ClubFlow

- 24121705 — Huynh Thanh Phuc
- 24127120 — Nguyen Diep Than

**Provisional claim: 64 / 100 for the partial Member A integration branch.** The prior Member B browser evidence is retained as historical evidence for the unchanged views. This branch adds Executive draft create/read and the null setup projection. No additional points are claimed for these API-only changes.

| Criterion | Max | We claim | Evidence |
|---|---:|---:|---|
| 1. Whole main flow in React | 25 | 13 | [Built demo](FRONTEND.md#review-and-demo): C1, C4 and C8–C11 run against the mock. The browser repairs A02/A04, confirms and publishes A01 only. Campaign writes, submission, applicant dashboard and review are still integration work. |
| 2. Routing, sign-in and shared state | 10 | 6 | [Route table](FRONTEND.md#routes-and-ownership) and [browser checks](scripts/check-pa3.mjs) cover role sign-in, protected entry, access refusal, API updates and selected reloads. The local hash router and session are still seams for the team's shared React Router and auth context. |
| 3. API data, loading, errors and empty lists | 10 | 7 | [Transport tests](tests/api-transport.test.mjs) and [mode checks](checks/pa3-member-b.md#reproduce) cover relative requests, visible loading/empty states and same-session Retry. Coverage is sampled across Member B screens. |
| 4. Forms | 10 | 6 | [Module evidence](checks/pa3-member-b.md) covers setup, draft generation and repair, assessment and results. The generated draft rejects an inverted window while retaining the value. Campaign, application and screening forms are pending integration. |
| 5. Contract and mock | 15 | 10 | [API contract](docs/api/README.md), [Node mock](mock/server.mjs) and [HTTP replay](tests/pa3-mock.test.mjs): 22 paired examples pass. The 44-pair draft passes structural checks. A separate HTTP test covers draft creation/read and setup isolation. Full live replay is pending. |
| 6. Responsive, semantic and valid | 5 | 4 | [Browser evidence](checks/pa3-member-b.md) covers primary PA3 views at 360, 768 and 1280 px. Nu HTML Checker reported zero errors in generated captures. A complete route-by-route target-size audit for all accounts is pending. |
| 7. Brief and rules file | 10 | 7 | [Brief](brief.md) and [rules](AGENTS.md) document the scope, contract, offline build and responsive checks. The stored brief does not preserve every original instruction verbatim. |
| 8. AI log | 10 | 7 | [PA#3 AI log](AI-LOG.md#pa3) records actual requests, scope decisions, visual regressions and independent review findings, with evidence. |
| 9. Commit history | 5 | 4 | Contract `c759a49`, initial mock `d413e17`, migration `85f2ab6` and scoped consumers. Contract changes `5dbd70e` preceded the corresponding fix `d91d9e0`. We do not claim a checkpoint before every request. |
| **Total** | **100** | **64** | **13 + 6 + 7 + 6 + 10 + 4 + 7 + 7 + 4 = 64.** |

## What we did not manage

Member A's C3 and C5–C7 flows, the shared router and auth context, and applicant interview times have not been verified in this branch. The records above come from assistant-run checks and source inspection. They do not establish manual verification by both team members or full team acceptance. The PA#2 report is preserved in Git history.

The first Member A HTTP test failed with 404 instead of 201 at `fef5fd2`. After the handler implementation, `npm test` passed 38/38 and `npm run build` passed. Integrated browser, four-mode and rendered HTML checks remain pending.
