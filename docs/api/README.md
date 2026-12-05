# ClubFlow PA3 HTTP contract

**PA3 integration contract.** The existing Member B resources and behaviors are the merged baseline. The requester approved the Member A contract and authorized the integrated feature branch without a waiting period for Member B review. [Decision register](../decisions/PA3-A-integration-decisions.md)

Base path `/api`. Protected routes require `Authorization: Bearer <token>`. The token identifies the user and role. IDs are nonempty strings; paths and bodies accept only documented parameters. Unless stated otherwise, JSON requests use `Content-Type: application/json`. Dates use `YYYY-MM-DD`; `HH:mm` means local 24-hour time in `Asia/Ho_Chi_Minh`. Timestamps use ISO 8601 with an offset. Interval end is exclusive.

Match literal resource paths such as `/campaigns/published` and `/applications/mine` before matching an ID parameter at the same level.

All JSON errors follow `{"error":{"code":"…","message":"…","fields":{},"details":{}}}`. `fields` maps input paths (for example `slots[0].end`) to messages. `details` carries endpoint-specific information. `400 VALIDATION_ERROR` means malformed or invalid input, `401 UNAUTHENTICATED` missing/invalid credentials, `403 FORBIDDEN` disallowed role, `404 NOT_FOUND` absent/hidden resource, `409 STATE_CONFLICT` operation blocked by current state, and `500 MOCK_ERROR` simulated failure. Resource docs list action-specific codes or error details.

`409 DUPLICATE_APPLICATION` identifies an existing application owned by the authenticated Applicant in `details.existingApplicationId`. `413 PAYLOAD_TOO_LARGE` rejects a request body over the documented multipart bound. Use the same envelope. Error details must omit private notes and other actors' data.

| Method and path | Roles | Resource |
|---|---|---|
| `POST /api/auth/login` | Anyone | [Auth](01-auth.md) |
| `GET /api/campaigns/published` | Anyone | [Campaign](02-campaigns.md) |
| `POST /api/campaigns` | Executive | [Campaign](02-campaigns.md) |
| `GET /api/campaigns/:id` | Executive | [Campaign](02-campaigns.md) |
| `PUT /api/campaigns/:id` | Executive | [Campaign](02-campaigns.md) |
| `POST /api/campaigns/:id/publish` | Executive | [Campaign](02-campaigns.md) |
| `POST /api/campaigns/:id/demo/close-applications` | Executive | [Campaign](02-campaigns.md) |
| `POST /api/campaigns/:id/demo/complete-interviews` | Executive | [Campaign](02-campaigns.md) |
| `GET /api/campaigns/:id/interview-setup` | Executive | [Setup](04-interview-setup.md) |
| `PUT /api/campaigns/:id/interview-setup` | Executive | [Setup](04-interview-setup.md) |
| `GET /api/campaigns/:id/slots` | Executive, Applicant | [Setup](04-interview-setup.md) |
| `POST /api/campaigns/:id/applications` | Applicant | [Applications](05-applications.md) |
| `GET /api/applications/mine` | Applicant | [Applications](05-applications.md) |
| `GET /api/campaigns/:id/applications` | Executive | [Screening](06-screening.md) |
| `GET /api/applications/:id` | Executive | [Screening](06-screening.md) |
| `PUT /api/applications/:id/screening-note` | Executive | [Screening](06-screening.md) |
| `PATCH /api/applications/:id/screening` | Executive | [Screening](06-screening.md) |
| `GET /api/campaigns/:id/applications.csv` | Executive | [Screening](06-screening.md) |
| `POST /api/campaigns/:id/schedule/generate` | Executive | [Schedule](07-schedules.md) |
| `GET /api/campaigns/:id/schedule` | Executive | [Schedule](07-schedules.md) |
| `PATCH /api/schedules/:id/assignments/:assignmentId` | Executive | [Schedule](07-schedules.md) |
| `POST /api/campaigns/:id/schedule/save` | Executive | [Schedule](07-schedules.md) |
| `POST /api/campaigns/:id/schedule/confirm` | Executive | [Schedule](07-schedules.md) |
| `GET /api/campaigns/:id/schedule.csv` | Executive | [Schedule](07-schedules.md) |
| `GET /api/interviews/mine` | Interviewer | [Interviews](08-interviews.md) |
| `GET /api/interviews/:id` | Assigned Interviewer | [Interviews](08-interviews.md) |
| `GET /api/applications/:id/cv` | Executive, owning Applicant, assigned Interviewer | [Interviews](08-interviews.md) |
| `POST /api/interviews/:id/assessment` | Assigned Interviewer | [Interviews](08-interviews.md) |
| `GET /api/campaigns/:id/results` | Executive | [Results](09-results.md) |
| `PATCH /api/applications/:id/result` | Executive | [Results](09-results.md) |
| `POST /api/campaigns/:id/results/publish` | Executive | [Results](09-results.md) |
| `GET /api/applications/:id/result` | Executive, owning Applicant | [Results](09-results.md) |
| `GET /api/notifications` | Applicant | [Notifications](10-notifications.md) |

## Replay and review

Read this file first, then replay resource examples in filename and page order on one fresh mock in `normal` mode, with no reset between resources. Seed `recruitment-2026`, draft `S01` and assignments `I01`–`I05` on 2026-11-08. Run the seeded public example before the new campaign is published. New writes use IDs captured from their actual responses to avoid changing the seeded review and schedule.

Use `exec`, `studentA`, `studentB`, `int-content` and `int-comms` to resolve `{{token:alias}}` via [demo login](01-auth.md). The account handles for `studentA` and `studentB` are `studenta` and `studentb`. Bind `{{campaignId}}`, `{{departmentId}}` and `{{positionId}}` from the create-draft response and `{{applicationId}}` from the first successful submission. Substitute them as literal example values and URL-encode opaque IDs when used in paths or queries. Set `BASE_URL` and run multipart examples from the repository root so the included fictional PDF resolves. A response ellipsis is an assertion wildcard, not request content.

[Ordered replay ledger and verification status](../../checks/pa3-contract-review.md)

Draft endpoints that deliberately differ from the master-plan sketch: use one setup resource for a coherent save of qualification, availability and room selection; retain the applicant slot read as its own projection. Publish exactly one result using `applicationId`; notification read/unread controls are outside the required slice.

## Changes

- 2026-11-29 — Proposed B resource contract for peer review.
- 2026-11-30 — Drafted Member A campaign, submission, review and dashboard operations with shared replay bindings. Existing B paths and roles are retained.
- 2026-11-30 — Recorded the integrated branch authorization. The 44 request/response examples and endpoint schemas remain the replay contract.
- 2026-12-05 — PA4 Go backend alignment: prefixed endpoint table paths with `/api` and bound deterministic freshly-seeded replay IDs (`camp-2`, `dept-3`, `pos-3`, `A07`) for automated `tools/contract-check.mjs` replay.
