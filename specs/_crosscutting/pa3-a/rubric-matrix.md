# PA3 integrated rubric targets

**Prepared** 2026-11-30 · **Status** Planning targets

The source is `PA3-rubric-react-front-end.pdf` in the sibling `Final-Project-Document` directory. Total possible marks are **100**. This matrix sets verification targets. Final evidence and claims belong in the submission report.

| Official criterion | Max / top band | Top-band conditions | Requirement, test and artifact targets | Current observation and remaining work | Owner |
| --- | --- | --- | --- | --- | --- |
| 1. Whole main flow in React | 25 / 22–25 | C1–C11 all reachable using app links and buttons in flow order with coherent example data and role screens. A01/A02 independently decided. No Fix these defects. | All C/F steps and A-INT-AC-001–008, A-INT-T012, `client/dist/`, proposed integrated verification and screenshots | B flows have baseline evidence. Run the complete fresh-seed integrated sequence and verify both newly submitted and seeded IDs. | A+B |
| 2. Routing, sign-in and shared state | 10 / 9–10 | Direct routes and reload, 404, links/actions, Back, safe sign-in return and denial across roles. One session context and hook. Logout clears it. Bearer on protected requests. Mutations refresh from API and preserve review filters. | A-M00/M02/M13 acceptance, A-INT-FR-002/004, A-INT-T006/T013, `FRONTEND.md` Routes and browser results | Baseline manual routing and Workspace session are observed. Verify actual HashRouter, auth and B route compatibility after migration. | A |
| 3. Data from API | 10 / 9–10 | Every screen reads API business data. Lists show meaningful empty with zero counts, slow shows loading, error offers Retry after normal restart without reload. No repeated requests while idle. Search debounces or cancels. | A-INT-FR-001/002, A-M13-AC-001/002, A-INT-T011/T013, mode captures and request log | B has mode coverage. Extend to A and every documented data route and run restart in the same session. | A+B |
| 4. Forms | 10 / 9–10 | Visible labels and client checks for all main forms, including nested positions. Associate per-field errors including API 400. Keep values, prevent duplicate sends, reject non-PDF/over 5 MB and over 300 words before send. | A-INT-FR-003, A-M03–M05 and A-M10/M11/M14 cases, B C4/C8/C10/C11 forms, A-INT-T013 | A forms await implementation. Recheck existing B setup/schedule/assessment/result error and retention behavior. | A+B |
| 5. Contract and mock | 15 / 14–15 | Index records base, auth, errors, endpoints/roles. Each has fields, limits, errors and example. Every actual call is documented and each example replays. Contract committed before callers, Changes entries, Node built-ins and all four modes. | A-INT-FR-006, A-INT-T001/T003/T011, `docs/api`, replay ledger, mock logs and real Git history | 33 draft endpoints, 44 examples structurally verified. Actual B-only 22 replay passed. Joint approval, merged contract, compatible runner and integrated provider/replay remain pending. | A+B |
| 6. Responsive, semantic, valid | 5 / 5 | All routes at 360, 768 and 1280 px. No page overflow or clipping. Standalone links/buttons at least 44 px tall at 360. Wide tables scroll inside wrapper. Landmarks, one h1, heading order, buttons for action and anchors for navigation. Zero rendered HTML errors. | A-INT-FR-004, A-INT-AC-002/003, A-INT-T013, screenshots, rendered HTML and checker output | B has selected screenshots. Capture and validate all integrated routes and drawer states. | A+B |
| 7. Brief and rules | 10 / 9–10 | Actual prompts in order cover steps, sole contract, stop on missing endpoint, no frontend edits to contract/mock, relative API, no fixtures in components, data states, router/forms/CSS, dependency approval, semantics and checks for flow, four modes, direct routes and widths. Rules record stack and prohibited behavior. | A-INT-T014, `brief.md`, `AGENTS.md` and constitution | Existing B prompt records and A request summaries exist. Review actual prompts verbatim where available for the submission and verify all constraints were supplied. | A+B |
| 8. AI-LOG | 10 / 9–10 | One actual tool/request entry per task. At least two genuine assistant mistakes with the check, what the user asked to correct and traceable change. | A-INT-T014, `AI-LOG.md`, actual run artifacts, commits and corrective requests | Records exist for performed tasks. Only count real qualifying incidents with evidence. | A+B |
| 9. Commit history | 5 / 5 | Contract first, then provider, then callers. Scoped descriptive commits per step/group and real checkpoints before assistant requests. Verify author and history. | A-INT-T001/T003–T005/T011/T015, source commits, checkpoints, staging CI and review | B history exists. A contract-only staging commit and implementation history are pending. Record missed checkpoints honestly and keep future changes scoped. | A+B |
| **Total** | **100** | Integrated submission | Final observed results and nine-row `SELF_ASSESSMENT_REPORT.md` | Pending full verification and review. | A+B |

See [traceability](traceability.md) for individual route, form, endpoint and handoff coverage. The release task verifies the submission archive and exact reviewed candidate.

## P8 refinements

Criterion 2 includes Bearer on signed-in public reads. Criterion 3 includes null setup, missing draft, distinct applicants and vanished temporary IDs. Criterion 4 includes Vitest/RTL and staged UI publication. Criterion 6 measures root clientWidth against 360/768/1280 and scrollWidth <= clientWidth without masked clipping. Criteria 1/5 retain pending grading equivalence/checker validation. Criterion 9 prepares the harness before contract checkpoint, then behavioral RED before GREEN. These are targets, not passing results.

## Evidence to attach before claiming each maximum

| Criterion | Required evidence on the candidate |
| --- | --- |
| 1 | T012 route sequence and role/record assertions for C1–C11, including independent A01/A02 and owner-only C11 notice. |
| 2 | T006/T013 direct/reload/Back/404/return/role/logout results and Bearer evidence on all signed-in API requests, including public reads. |
| 3 | T013 per-route 4-mode results with zero empty counts, same-session Retry and request log showing no redundant reads and debounced or canceled search. |
| 4 | T007–T013 results per main form showing labels, indexed and API errors, retained data, in-flight submit guard and PDF/word boundaries. |
| 5 | T011 executed 44-example replay, unchanged 22 B assertions, request-to-contract comparison, four mode checks and contract-before-caller commits. |
| 6 | T013 actual width, control-size, semantic and rendered HTML measurements, with results for 360/768/1280 and an open review drawer. |
| 7 | T014 actual prompt sources, in-order transcript and current rules. Preserve transcript gaps. |
| 8 | T014 real per-task log with at least two independently traceable user corrections and triggering checks for the highest band. |
| 9 | T015 exact candidate history with contract, provider and consumer order, scoped commits and genuine checkpoints. Preserve missing historical checkpoints. |

Current A evidence covers create/read/update drafts and nullable setup. The complete UI walkthrough, full live replay and final verification remain pending. The maximum is a target. Historical scoring evidence must come from actual prompts and commits.
