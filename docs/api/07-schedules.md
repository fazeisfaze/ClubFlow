# Executive interview schedule

All routes in this resource are Executive only. Campaign paths use the campaign ID; the edit path uses the schedule ID and an assignment ID belonging to that schedule. There are no query parameters. All endpoints may return `401`, `403`, `404` and `500`. Mutations may return `409 STATE_CONFLICT` when the schedule is confirmed. Confirmed interviews are exposed through role-scoped projections.

The schedule DTO is `{id:string,campaignId:string,status:"DRAFT"|"CONFIRMED",stale:boolean,date:string,windowStart:string,windowEnd:string,durationMinutes:15|20|30,assignments:Assignment[]}`. `Assignment` has string `id`, `applicationId`, `applicantId`, `applicant`, `positionId`, `position`, nullable string `interviewerId`, `interviewer`, `roomId`, `room`, `start`, `end`, status `PROPOSED|UNASSIGNED|CONFLICT|CONFIRMED`, nullable string `reason`, and `conflicts` (array of `{kind:"applicant"|"interviewer"|"room",otherApplicationId:string}`). Summaries derive from the assignments array, including in empty mode. Availability may cover an interview via adjacent eligible intervals without a gap. Initial fixture rows may be off the slot grid to demonstrate the documented overlap, but must fit the underlying availability.

## `POST /api/campaigns/:id/schedule/generate`

Confirmed assignments reserve shared applicants, interviewers and rooms across campaigns, including superseded campaigns. Generation skips overlapping candidates. Draft reads and edits report occupied intervals as conflicts, and confirmation rechecks those intervals with the existing 409 blocker format. An interval ending at another interval's start is available.

Every schedule DTO also has `revision`, a positive integer identifying the working snapshot. Setup changes, regeneration and row edits advance it. Generated starts are the configured club slot starts that fit the requested window. Unassigned rows carry a specific eligibility or conflict reason.

For the proposed A integration, accepted screening changes that alter shortlist membership invalidate an existing draft for that campaign and advance its revision. Invalidating setup or availability follows the same stale-draft rule. Notes, equivalent saves and changes confined to a different campaign do not advance the revision. Confirming always rechecks closure, review completeness, eligibility and assignments. [Screening writes](06-screening.md)

Requires JSON `date` (ISO date after closure and matching setup), `windowStart` and `windowEnd` (`HH:mm`, ordered and long enough for a slot), and `durationMinutes` (15/20/30, matching the campaign’s current setup). `200`: schedule DTO. Visit shortlisted applications in ascending application ID and use first allowed start time, qualified and available interviewer, and available selected room, sorting equal choices by ID. If no combination works, keep an Unassigned row with reason. Fixed mock responses are permitted if they honor the scenario. `400` for malformed settings; `409` for no shortlisted records or locked schedule. The example leaves the seeded draft intact for the confirmation walkthrough.

```http
POST /api/campaigns/recruitment-2026/schedule/generate
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"date":"2026-11-07","windowStart":"09:00","windowEnd":"11:00","durationMinutes":25}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"VALIDATION_ERROR","message":"Please correct the highlighted fields.","fields":{"durationMinutes":"Choose 15, 20, or 30 minutes."},"details":{}}}
```

## `GET /api/campaigns/:id/schedule`

No body. `200`: current schedule DTO, or `404` if there is no draft or confirmed schedule.

```http
GET /api/campaigns/recruitment-2026/schedule
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"S01","campaignId":"recruitment-2026","status":"DRAFT","revision":1,"stale":false,"date":"2026-11-07","windowStart":"09:00","windowEnd":"11:00","durationMinutes":20,"assignments":[…]}
```

## `POST /api/campaigns/:id/schedule/confirm`

JSON requires `revision` (the positive integer from the schedule last reviewed); `400` for an invalid revision. `200`: confirmed schedule DTO. If the working revision differs, `409 STATE_CONFLICT` returns `details.currentSchedule` without confirming. Review that returned timetable before confirming again. Otherwise, `409` exposes `details.blockers` (`{applicationId:string|null,reason:string}[]`) for conflicts, unscheduled or invalid rows, stale settings, open applications, incomplete screening or absent eligible applications. Recheck validity at confirmation; lock campaign, screening and schedule writes and release only personal confirmed assignments. Does not publish results. This initial request exercises refusal.

```http
POST /api/campaigns/recruitment-2026/schedule/confirm
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"revision":1}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"STATE_CONFLICT","message":"The schedule is not ready to confirm.","fields":{},"details":{"blockers":[{"applicationId":"A01","reason":"Overlaps A02 for the same applicant."},{"applicationId":"A02","reason":"Overlaps A01 for the same applicant."},{"applicationId":"A04","reason":"No interview assigned."}]}}}
```

## `PATCH /api/schedules/:id/assignments/:assignmentId`

JSON requires `start` (`HH:mm`), `interviewerId` and `roomId` (existing IDs); duration is inherited, not edited per row. `400` for bad fields; `409` for stale or confirmed schedule. `200` returns updated working draft DTO, including both sides of new overlaps. An existing but unqualified or unavailable resource leaves the assignment Unassigned with specific reason; an actual conflicting time on an otherwise eligible resource returns Conflict. No public visibility changes.

```http
PATCH /api/schedules/S01/assignments/I02
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"start":"09:20","interviewerId":"interviewer-bao","roomId":"room-c101"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"S01","campaignId":"recruitment-2026","status":"DRAFT","revision":2,"stale":false,"date":"2026-11-07","windowStart":"09:00","windowEnd":"11:00","durationMinutes":20,"assignments":[…]}
```

```http
PATCH /api/schedules/S01/assignments/I04
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"start":"10:00","interviewerId":"interviewer-bao","roomId":"room-c102"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"S01","campaignId":"recruitment-2026","status":"DRAFT","revision":3,"stale":false,"date":"2026-11-07","windowStart":"09:00","windowEnd":"11:00","durationMinutes":20,"assignments":[…]}
```

## `POST /api/campaigns/:id/schedule/save`

No body. `200` returns schedule DTO and keeps the working draft on the mock for later viewing; does not confirm. `409` for a stale or confirmed schedule.

```http
POST /api/campaigns/recruitment-2026/schedule/save
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"S01","campaignId":"recruitment-2026","status":"DRAFT","revision":3,"stale":false,"date":"2026-11-07","windowStart":"09:00","windowEnd":"11:00","durationMinutes":20,"assignments":[…]}
```

```http
POST /api/campaigns/recruitment-2026/schedule/confirm
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"revision":3}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"S01","campaignId":"recruitment-2026","status":"CONFIRMED","revision":3,"stale":false,"date":"2026-11-07","windowStart":"09:00","windowEnd":"11:00","durationMinutes":20,"assignments":[…]}
```

## `GET /api/campaigns/:id/schedule.csv`

No body. `200` returns UTF-8 `text/csv` with a header, then one row per assignment in the displayed timetable; empty mode returns just the header.

```http
GET /api/campaigns/recruitment-2026/schedule.csv
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: text/csv; charset=utf-8
```

## Changes

- 2026-11-29 — Proposed draft, edit, save, confirm and export resources.
- 2026-11-29 — Changed the A02 repair example to 09:20 in C101. At 09:40 in C102 it still overlapped A03, so the documented successful confirmation was unreachable.
- 2026-11-29 — Confirmation requires the reviewed draft revision; generation considers configured slot starts.
- 2026-11-30 — Drafted cross-module draft invalidation for Member A writes. The existing revision mismatch and confirm response shapes are unchanged.
- 2026-11-30 — Confirmed assignments from other campaigns occupy the same applicant, interviewer and room resources on overlapping dates and times. Generation avoids them. Draft reads, edits and confirmation report conflicts using the existing DTO and 409 blockers, including for superseded campaigns. Generation reports invalid configured dates as 400 field errors.
- 2026-12-05 — PA4 Go backend alignment: omitted non-JSON CSV body in answer block per `tools/contract-check-README.md`.
