# PA3 Member A implementation status

Snapshot from `feat/pa3-member-a` at `4198098` on 2026-11-30, before this implementation pass. Historical B compatibility reference is staging `5e9ae28`. This is an implementation inventory, separate from peer approval and final rubric acceptance. Evidence below refers to [previously recorded runs](pa3-a-verification.md), not a fresh execution at this snapshot. See the [Member A module index](../specs/PA3-member-A.md), [shared tasks](../specs/_crosscutting/pa3-a/tasks.md), and [rubric matrix](../specs/_crosscutting/pa3-a/rubric-matrix.md) for requirement and dependency identifiers.

| Module and tasks | Status | Provider, UI and observed evidence | Remaining work and dependencies | Rubric |
| --- | --- | --- | --- | --- |
| M00 shell and router | NOT_IMPLEMENTED | `client/src/App.jsx` retains manual hash routing and PA2 paths. | Joint router/dependency approval, HashRouter, canonical paths, role guards, back/reload, and replacement browser CI. | 1, 2, 6 |
| M02 session and access | PARTIAL | `Workspace.jsx` retains B session/sign-in and M01. | Shared AuthContext, signed-in public Bearer, consistent unauthorized recovery and route return. Depends on router and dependency review. | 2, 3 |
| M03 campaign lifecycle | PARTIAL | `mock/server.mjs`, `tests/pa3-mock.test.mjs`: create/read `65c32b4`, stable nested updates `2e61cae`, publish `ba66a74`, close `3da92b6`. | Build the Executive editor, preview and transitions, validate indexed frontend feedback and C1 handoff. | 1, 4, 5 |
| M04 departments | PARTIAL | Nested department IDs stored through campaign create/update. | Draft editor add/edit/remove, nested errors and publication/readback verification. Depends on M03 editor. | 1, 4 |
| M05 positions and quotas | PARTIAL | Nested position IDs, quota validation and published discovery tested. | Draft editor position management, indexed errors and application route selection. Depends on M03/M04. | 1, 4 |
| M10 application submission | NOT_IMPLEMENTED | Published discovery and applicant slot reads exist, but the submission provider and UI are absent. | Build contract multipart submit, closed/duplicate guards, field errors, selected slots and success handoff. Depends on scoped setup and M11. | 1, 3, 4, 5 |
| M11 PDF upload and access | PARTIAL | B demo CV read remains covered by the existing baseline. No A upload provider. | Validate PDF/limit and enforce the documented role-specific read rules for newly submitted applications. | 1, 4, 5 |
| M12 My Applications | NOT_IMPLEMENTED | B notifications and interview projections do not provide the A owned applications dashboard. | Owned list, interview/results projections, route and all mock modes. Depends on new submission and scoped schedule/results. | 1, 2, 3 |
| M13 review list and statistics | NOT_IMPLEMENTED | Legacy PA2 view does not satisfy the A mock-backed review requirement. | Scoped list, counts, search, status filters and pagination, with empty/error behavior. Depends on submissions. | 1, 3 |
| M14 review detail and notes | NOT_IMPLEMENTED | No A review detail or note provider/UI. | Drawer, private notes and CV access, role checks and confirmed locks. Depends on M11/M13. | 1, 4, 5 |
| M15 screening | NOT_IMPLEMENTED | No A screening mutation. | Independent shortlist/reject with scoped revision invalidation, confirmed lock and review handoff. Depends on M13/M14. | 1, 4, 5 |
| M24 review CSV | NOT_IMPLEMENTED | Existing B schedule CSV is separate. | Authorized filtered application CSV via contract and review view, with escaping and no private notes. Depends on M13. | 1, 3, 5 |

| Shared task | Status | Evidence or remaining gate |
| --- | --- | --- |
| T001 | BLOCKED | Contract is committed locally (`ba182b3`), but named peer approval and a reviewed green merge to staging remain pending. Isolated implementation is authorized. |
| T002 | PARTIAL | Exact original 22 B replays preserved and run, recorded in earlier Node evidence. Fresh browser regression of the candidate remains due. |
| T003 | PARTIAL | `b028a45` enforces exact 22 B execution and 44 structural pairs. Full live lane and grading checker compatibility remain pending. |
| T004 | PARTIAL | Behavioral RED recorded at `fef5fd2` and setup RED at `99a9da7`. Draft and setup isolation assertions exist, with peer validation pending. |
| T005 | PARTIAL | Independent draft IDs and scoped setup/slots are verified. `mock/schedule.mjs` and B schedule/results still need end-to-end scoping for new campaigns. |
| T006 | NOT_IMPLEMENTED | Real router/auth migration and production smoke pending. |
| T007 | PARTIAL | Scoped setup/slots `4198098` verified in HTTP. C3-to-C4 UI and new-campaign scheduling are pending. |
| T008 | NOT_IMPLEMENTED | Multipart application/CV write and negative paths pending. |
| T009 | NOT_IMPLEMENTED | Review and owned projections, schedule revision and confirmed lock integration pending. |
| T010 | NOT_IMPLEMENTED | Full application UI handoff and API-only assertions pending. |
| T011 | PARTIAL | Prior production build and 40/40 Node run recorded. 44-pair live replay and final exact build pending. |
| T012 | NOT_IMPLEMENTED | Complete C1–C11 in one continuous browser session has not been demonstrated. |
| T013 | NOT_IMPLEMENTED | Full integrated router, forms, modes, width and HTML verification pending. Historical B captures are separate evidence. |
| T014 | PARTIAL | Existing report estimates 64/100 for partial integration. Candidate scoring, traceability closure and submission docs pending. |
| T015 | BLOCKED | Depends on complete candidate and actual peer review. Submission package not prepared. |
