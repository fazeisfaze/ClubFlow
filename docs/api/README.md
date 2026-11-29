# ClubFlow PA3 HTTP contract

**Draft for Member A review.** Covers Member B and the read/auth seams needed to exercise those features. Before implementation, Member A must review these seams and add the remaining C2/C3/C5–C7 endpoints for the complete team contract. No mock or client should treat this draft as approved.

Base path `/api`. Protected routes require `Authorization: Bearer <token>`. The token identifies the user and role. IDs are nonempty strings; paths and bodies accept only documented parameters. Unless stated otherwise, JSON requests use `Content-Type: application/json`. Dates use `YYYY-MM-DD`; `HH:mm` means local 24-hour time in `Asia/Ho_Chi_Minh`. Timestamps use ISO 8601 with an offset. Interval end is exclusive.

All JSON errors follow `{"error":{"code":"…","message":"…","fields":{},"details":{}}}`. `fields` maps input paths (for example `slots[0].end`) to messages. `details` carries endpoint-specific information. `400 VALIDATION_ERROR` means malformed or invalid input, `401 UNAUTHENTICATED` missing/invalid credentials, `403 FORBIDDEN` disallowed role, `404 NOT_FOUND` absent/hidden resource, `409 STATE_CONFLICT` operation blocked by current state, and `500 MOCK_ERROR` simulated failure. Resource docs list action-specific codes or error details.

| Method and path (relative to `/api`) | Roles | Resource |
|---|---|---|
| `POST /auth/login` | Anyone | [Auth](01-auth.md) |
| `GET /campaigns/published` | Anyone | [Campaign](02-campaigns.md) |
| `GET`, `PUT /campaigns/:id/interview-setup` | Executive | [Setup](04-interview-setup.md) |
| `GET /campaigns/:id/slots` | Executive, Applicant | [Setup](04-interview-setup.md) |
| `POST /campaigns/:id/schedule/generate` | Executive | [Schedule](07-schedules.md) |
| `GET /campaigns/:id/schedule` | Executive | [Schedule](07-schedules.md) |
| `PATCH /schedules/:id/assignments/:assignmentId` | Executive | [Schedule](07-schedules.md) |
| `POST /campaigns/:id/schedule/save` | Executive | [Schedule](07-schedules.md) |
| `POST /campaigns/:id/schedule/confirm` | Executive | [Schedule](07-schedules.md) |
| `GET /campaigns/:id/schedule.csv` | Executive | [Schedule](07-schedules.md) |
| `GET /interviews/mine` | Interviewer | [Interviews](08-interviews.md) |
| `GET /interviews/:id` | Assigned Interviewer | [Interviews](08-interviews.md) |
| `GET /applications/:id/cv` | Executive, owning Applicant, assigned Interviewer | [Interviews](08-interviews.md) |
| `POST /interviews/:id/assessment` | Assigned Interviewer | [Interviews](08-interviews.md) |
| `GET /campaigns/:id/results` | Executive | [Results](09-results.md) |
| `PATCH /applications/:id/result` | Executive | [Results](09-results.md) |
| `POST /campaigns/:id/results/publish` | Executive | [Results](09-results.md) |
| `GET /applications/:id/result` | Executive, owning Applicant | [Results](09-results.md) |
| `GET /notifications` | Applicant | [Notifications](10-notifications.md) |

## Replay and review

Read this file first, then replay resource examples in filename and page order on a fresh mock in `normal` mode. Use aliases `exec`, `studentA`, `int-content`, `int-comms` resolved via the documented demo accounts. Proposed seed: `recruitment-2026`, draft `S01` and assignments `I01`–`I05`; default replay date is after the scheduled interview end, with applications already closed and reviewed. **Open decision:** agree a separate documented open-campaign scenario or mock clock for A's submission walkthrough without changing the stored dates or relying on machine time.

Draft endpoints that deliberately differ from the master-plan sketch: use one setup resource for a coherent save of qualification, availability and room selection; retain the applicant slot read as its own projection. Publish exactly one result using `applicationId`; notification read/unread controls are outside the required slice.

## Changes

- 2026-11-29 — Proposed B resource contract for peer review.
