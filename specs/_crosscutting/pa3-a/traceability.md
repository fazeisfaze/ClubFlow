# PA3 requirements and evidence traceability

**Prepared** 2026-11-30 · **Status** Implemented and locally verified on the integrated branch

Use the [module index](../../PA3-member-A.md), [contract inventory](../../../docs/api/README.md), [route and verification matrix](plan.md) and [shared task graph](tasks.md).

| Modules | Implementation checkpoints and observed verification |
| --- | --- |
| M00, M02 | `a71336f`, `8dc6001`. Production aliases, Back, reload, role denial, sign-in return and logout. [Route checks](../../../scripts/browser-check.mjs) |
| M03–M05 | `a5978c1`, `8dc6001`. Draft persistence and preview, invalid publication, nested rows, public selection and timeline transitions. [Walkthrough](../../../scripts/check-pa3-a-campaign.mjs) |
| M10–M12 | `c295ff8`, `d1a094b`. Multipart submission, file validation, duplicate and closed refusal, confirmed time and published result on the owning row. [Walkthrough](../../../scripts/check-pa3-a-campaign.mjs) |
| M13–M15, M24 | `9fa2928`, `2d11fe4`, `d1a094b`. Review filters and figures, private detail, note and CV, isolated decisions, CSV and confirmed lock. [Verification](../../../checks/pa3-integrated-verification.md) |
| Member B compatibility | `d1a094b`. Scoped timetable and assessment handoff, unchanged seeded S01, 22 original examples and four browser mock modes. [Replay](../../../tests/pa3-mock.test.mjs) |

## Module requirements to target tasks

| Module | Requirement and acceptance IDs | Provider and browser targets | Evidence |
| --- | --- | --- | --- |
| [M00 · App shell and routing](../../003-m00-app-shell-router/spec.md) | A-M00-FR-001–003; A-M00-AC-001–003 | [Module tasks](../../003-m00-app-shell-router/tasks.md), T021/T022, T031 regressions | See the integrated evidence above. |
| [M02 · Sign-in and access](../../005-m02-auth-access/spec.md) | A-M02-FR-001–003; A-M02-AC-001–003 | [Module tasks](../../005-m02-auth-access/tasks.md), T021/T022, T031 peer and regressions | See the integrated evidence above. |
| [M03 · Campaign lifecycle](../../006-m03-campaign-lifecycle/spec.md) | A-M03-FR-001–003; A-M03-AC-001–003 | [Module tasks](../../006-m03-campaign-lifecycle/tasks.md), T011/T012 and T021/T022, T031 peer and regressions | See the integrated evidence above. |
| [M04 · Campaign departments](../../007-m04-departments/spec.md) | A-M04-FR-001–003; A-M04-AC-001–003 | [Module tasks](../../007-m04-departments/tasks.md), T011/T012 and T021/T022, T031 peer and regressions | See the integrated evidence above. |
| [M05 · Positions and quotas](../../008-m05-positions-quotas/spec.md) | A-M05-FR-001–003; A-M05-AC-001–003 | [Module tasks](../../008-m05-positions-quotas/tasks.md), T011/T012 and T021/T022, T031 peer and regressions | See the integrated evidence above. |
| [M10 · Application submission](../../013-m10-application-submission/spec.md) | A-M10-FR-001–003; A-M10-AC-001–003 | [Module tasks](../../013-m10-application-submission/tasks.md), T011/T012 and T021/T022, T031 peer and regressions | See the integrated evidence above. |
| [M11 · CV selection and access](../../014-m11-cv-upload-access/spec.md) | A-M11-FR-001–003; A-M11-AC-001–003 | [Module tasks](../../014-m11-cv-upload-access/tasks.md), T011/T012 and T021/T022, T031 peer and regressions | See the integrated evidence above. |
| [M12 · My Applications](../../015-m12-my-applications/spec.md) | A-M12-FR-001–003; A-M12-AC-001–003 | [Module tasks](../../015-m12-my-applications/tasks.md), T011/T012 and T021/T022, T031 peer and regressions | See the integrated evidence above. |
| [M13 · Review list and statistics](../../016-m13-review-list-statistics/spec.md) | A-M13-FR-001–003; A-M13-AC-001–003 | [Module tasks](../../016-m13-review-list-statistics/tasks.md), T011/T012 and T021/T022, T031 peer and regressions | See the integrated evidence above. |
| [M14 · Review drawer and private note](../../017-m14-review-drawer-private-note/spec.md) | A-M14-FR-001–003; A-M14-AC-001–003 | [Module tasks](../../017-m14-review-drawer-private-note/tasks.md), T011/T012 and T021/T022, T031 peer and regressions | See the integrated evidence above. |
| [M15 · Screening decision](../../018-m15-screening-decision/spec.md) | A-M15-FR-001–003; A-M15-AC-001–003 | [Module tasks](../../018-m15-screening-decision/tasks.md), T011/T012 and T021/T022, T031 peer and regressions | See the integrated evidence above. |
| [M24 · Review CSV](../../027-m24-csv-export/spec.md) | A-M24-FR-001–003; A-M24-AC-001–003 | [Module tasks](../../027-m24-csv-export/tasks.md), T011/T012 and T021/T022, T031 peer and regressions | See the integrated evidence above. |

## C1–C11 routes, forms and integration edges

Examples use the recorded B fixture where applicable. New walkthrough and draft plans use captured IDs. Existing B ownership and evidence are linked by its [module index](../../PA3-member-B.md) and [verification record](../../../checks/pa3-member-b.md).

| Step and edge | Browser route and form/action | HTTP coverage | Acceptance and execution |
| --- | --- | --- | --- |
| C1 → C2/C5 | `#/` and `#/public`, published details and Apply handoff | `GET /campaigns/published` | M06, A-M00-AC-002, A-M10-AC-001, A-INT-T006/T007/T010 |
| C2 → all role homes | `#/signin`, sign-in and sign-out, safe return and role denial | `POST /auth/login` and M01 Bearer use | A-M00-AC-001–003, A-M02-AC-001–003, A-INT-T006 |
| C3 → C1/C4/C7 | `#/campaign`, draft rows, save, preview, publish, close applications | `POST /campaigns`, `GET/PUT /campaigns/:id`, `POST /campaigns/:id/publish`, `POST /campaigns/:id/demo/close-applications` | A-M03/M04/M05 acceptance, A-INT-AC-001/002, A-INT-T007 |
| C4 → C5/C8 | `#/pa3/setup`, interviewer mapping, availability, rooms and duration | `GET/PUT /campaigns/:id/interview-setup`; `GET /campaigns/:id/slots` | B M07–M09, A-M10-AC-001/003, A-INT-T007/T008/T012 |
| C5 → C6/C7 | `#/apply`, PDF/statement, slots, two positions, duplicate and closed inputs kept | `POST /campaigns/:id/applications`; public and slot reads | A-M10/M11 acceptance, A-INT-T008/T010 |
| C6 ← C9/C11 | `#/my-applications`, own application rows, time/room and published outcome | `GET /applications/mine`, `GET /applications/:id/result`, `GET /notifications` | A-M12-AC-001–003, A-INT-T009/T012 |
| C7 → C8 | `#/applications`, query, row drawer, note, Shortlist/Reject and review CSV | `GET /campaigns/:id/applications`, `GET /applications/:id`, protected `GET /applications/:id/cv`, `PUT /applications/:id/screening-note`, `PATCH /applications/:id/screening`, `GET /campaigns/:id/applications.csv` | A-M13/M14/M15/M24 acceptance, A-INT-AC-002/003/004, A-INT-T009 |
| C8 → C9 | `#/schedule` and `#/pa3/schedule`, generate form, edit/resolve/assign, save, export | `GET /campaigns/:id/schedule`, `POST /campaigns/:id/schedule/generate`, `PATCH /schedules/:id/assignments/:assignmentId`, `POST /campaigns/:id/schedule/save`, `GET /campaigns/:id/schedule.csv` | B M16–M18, A-M15-AC-002, A-M24-AC-003, A-INT-AC-004/005, A-INT-T012/013 |
| C9 → C6/C10 | Same schedule screen, summary/confirmation, locks and demo completion after confirm | `POST /campaigns/:id/schedule/confirm`, `POST /campaigns/:id/demo/complete-interviews` and denied A/B writes | B M19, A-M03-AC-003, A-M12-AC-002, A-M14-AC-003, A-M15-AC-003, A-INT-T012 |
| C10 → C11 | `#/pa3/interviews` and `#/pa3/interviews/I01`, assigned PDF and assessment form | `GET /interviews/mine`, `GET /interviews/:id`, `GET /applications/:id/cv`, `POST /interviews/:id/assessment` | B M20/M21, A-M11-AC-003, A-INT-T012/013 |
| C11 → C6 | `#/pa3/results`, `#/pa3/notifications`, `#/pa3/result/A01`; result form and index-linked notice | `GET /campaigns/:id/results`, `PATCH /applications/:id/result`, `POST /campaigns/:id/results/publish`, `GET /applications/:id/result`, `GET /notifications` | B M22/M23, A-M12-AC-003, A-INT-T012/013 |
| Cross-flow | Unknown hash, signed-out direct entries, reload, Back, role denial, mock recovery | A gateway 401/403/404 probes, 500 Retry, empty and slow cases, scope audits of requests | A-INT-FR-001–006, A-INT-AC-001–008, A-INT-T011/T013 |

HTTP paths in this table are relative to `/api`. Role and authorization details follow the [contract](../../../docs/api/README.md).

## Evidence updates

Record the exact candidate and seed, case ID, command and outcome, artifact path and reviewing teammate for each run. For RED record the observed reason before changes. For GREEN compare unchanged assertions and link the provider/consumer commits. Retain any characterized baseline pass as separate proof. Link final results to A-INT-T011–T015 and the [rubric matrix](rubric-matrix.md).
