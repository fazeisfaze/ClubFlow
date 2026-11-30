# Campaign discovery and Executive editor

## `GET /api/campaigns/published`

Anyone, no parameters or body. `200` returns `{campaign:Campaign|null}`, with `null` when no published campaign is discoverable. After the application deadline a published campaign can remain visible with `acceptingApplications:false`. `Campaign` has string `id`, `name`, `club`, `description`, `opensAt`, `closesAt`, `instructions`, boolean `acceptingApplications`, and `departments` (array of `{id:string,name:string,positions:Position[]}`). `Position` has string `id`, `title`, `description`, `requirements` and integer `quota`. Never return a draft or private screening data. `500` in error mode.

```http
GET /api/campaigns/published
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"campaign":{"id":"recruitment-2026","name":"Tuyển thành viên Câu lạc bộ 2026","club":"CLB Sáng tạo Sinh viên","description":"…","opensAt":"2026-10-01","closesAt":"2026-10-30","instructions":"…","acceptingApplications":false,"departments":[…]}}
```

## Executive campaign resource

All operations below require Executive. Campaign IDs are nonempty opaque strings in the path. No query parameters. Apply the common 401, 403 and 500 responses. Reads and writes to unknown campaign IDs return 404. All locked configuration writes return 409 `STATE_CONFLICT` and preserve saved state.

A write body contains the complete editable draft. Unknown fields return 400. A draft can be incomplete. Missing text defaults to the empty string, dates to null, quota to null, and row arrays to empty. The returned Executive record includes the editable fields plus string `id`, `state` (`Draft` or `Published`) and boolean `locked`. There is no close-state override in a write body.

| Field | Type and validation |
| --- | --- |
| `name`, `club` | Strings of up to 120 characters each. Nonblank when publishing. |
| `description`, `instructions` | Strings of up to 5,000 and 2,000 characters respectively. Nonblank when publishing. |
| `opensAt`, `closesAt` | Date strings or null in drafts. Publish requires both real dates and `opensAt <= closesAt`. |
| `departments` | Array of up to 30 ordered department rows. At least one on publish. Each has `name` up to 120 characters and `positions` array up to 30 ordered rows. Names must be nonblank and each department must have a position at publish. |
| `positions` | Each row has `title` up to 120 characters, `description` and `requirements` up to 2,000 characters, and `quota`, an integer from 0 to 1,000 or null while drafting. Publish requires all three text fields nonblank and quota from 1 to 1,000. |
| Nested `id` | Omit for a new department or position. Existing IDs must belong to the submitted campaign and correct parent. Reject unknown or repeated IDs with an indexed 400. IDs of saved records remain stable. |

Return per-input keys such as `closesAt` and `departments[0].positions[0].quota`. Failed writes preserve prior state. An accepted operation cannot orphan an existing reference. Changes to schedule inputs follow [schedule revision rules](07-schedules.md). The interview date and duration belong to [interview setup](04-interview-setup.md).

## `POST /api/campaigns`

Creates an Executive Draft from the editable body. `201 {campaign:ExecutiveCampaign}`. Returns 400 for invalid fields. The new draft does not change public discovery. For replay capture `campaignId`, `departmentId` and `positionId` from the returned draft.

```http
POST /api/campaigns
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"name":"Winter recruitment","club":"ClubFlow Demo","description":"Recruit winter volunteers","opensAt":"2026-11-08","closesAt":"2026-11-09","instructions":"Choose a position and provide a sample PDF.","departments":[{"name":"Editorial","positions":[{"title":"Editor","description":"Edit club stories.","requirements":"Work with a team.","quota":2}]}]}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"campaign":{"id":"{{campaignId}}","name":"Winter recruitment","club":"ClubFlow Demo","description":"Recruit winter volunteers","opensAt":"2026-11-08","closesAt":"2026-11-09","instructions":"Choose a position and provide a sample PDF.","departments":[{"id":"{{departmentId}}","name":"Editorial","positions":[{"id":"{{positionId}}","title":"Editor","description":"Edit club stories.","requirements":"Work with a team.","quota":2}]}],"state":"Draft","locked":false}}
```

## `GET /api/campaigns/:id`

No body. `200 {campaign:ExecutiveCampaign}` for the editor or its Executive preview, including drafts.

```http
GET /api/campaigns/{{campaignId}}
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"campaign":{"id":"{{campaignId}}","name":"Winter recruitment","club":"ClubFlow Demo","description":"Recruit winter volunteers","opensAt":"2026-11-08","closesAt":"2026-11-09","instructions":"Choose a position and provide a sample PDF.","departments":[{"id":"{{departmentId}}","name":"Editorial","positions":[{"id":"{{positionId}}","title":"Editor","description":"Edit club stories.","requirements":"Work with a team.","quota":2}]}],"state":"Draft","locked":false}}
```

## `PUT /api/campaigns/:id`

Replaces the editable fields of the selected Draft. Use the IDs returned by the API for existing rows. `200 {campaign:ExecutiveCampaign}`. 400 for malformed or invalid fields. 409 for a confirmed lock, a Published campaign, or removing or reparenting a referenced row. Published dates and position IDs are stable.

With a saved interview setup, `closesAt` is required and must precede the interview date. Updates and publication return 400 with a `closesAt` field error for an incompatible date.

```http
PUT /api/campaigns/{{campaignId}}
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"name":"Winter recruitment","club":"ClubFlow Demo","description":"Recruit winter volunteers","opensAt":"2026-11-08","closesAt":"2026-11-09","instructions":"Choose a position and provide a sample PDF.","departments":[{"id":"{{departmentId}}","name":"Editorial","positions":[{"id":"{{positionId}}","title":"Editor","description":"Edit club stories.","requirements":"Work with a team.","quota":2}]}]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"campaign":{"id":"{{campaignId}}","name":"Winter recruitment","club":"ClubFlow Demo","description":"Recruit winter volunteers","opensAt":"2026-11-08","closesAt":"2026-11-09","instructions":"Choose a position and provide a sample PDF.","departments":[{"id":"{{departmentId}}","name":"Editorial","positions":[{"id":"{{positionId}}","title":"Editor","description":"Edit club stories.","requirements":"Work with a team.","quota":2}]}],"state":"Draft","locked":false}}
```

## `POST /api/campaigns/:id/publish`

Uses the saved draft. No body. `200 {campaign:ExecutiveCampaign}`. 400 with indexed errors if the saved draft is incomplete or inconsistent. 409 for an already Published campaign, confirmed lock, or another discoverable campaign whose window has not ended (including a future opening). A closed prior campaign may be replaced. Successful publication selects this campaign for `/campaigns/published`; prior IDs remain individually addressable, and prior private records keep their ownership and dates.

Replay the following three steps on the newly created campaign in order. The first temporarily sets a draft quota to zero. The third repairs it before publication.

```http
PUT /api/campaigns/{{campaignId}}
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"name":"Winter recruitment","club":"ClubFlow Demo","description":"Recruit winter volunteers","opensAt":"2026-11-08","closesAt":"2026-11-09","instructions":"Choose a position and provide a sample PDF.","departments":[{"id":"{{departmentId}}","name":"Editorial","positions":[{"id":"{{positionId}}","title":"Editor","description":"Edit club stories.","requirements":"Work with a team.","quota":0}]}]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"campaign":{"id":"{{campaignId}}","name":"Winter recruitment","club":"ClubFlow Demo","description":"Recruit winter volunteers","opensAt":"2026-11-08","closesAt":"2026-11-09","instructions":"Choose a position and provide a sample PDF.","departments":[{"id":"{{departmentId}}","name":"Editorial","positions":[{"id":"{{positionId}}","title":"Editor","description":"Edit club stories.","requirements":"Work with a team.","quota":0}]}],"state":"Draft","locked":false}}
```

```http
POST /api/campaigns/{{campaignId}}/publish
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"VALIDATION_ERROR","message":"Please correct the highlighted fields.","fields":{"departments[0].positions[0].quota":"Enter a positive integer."},"details":{}}}
```

```http
PUT /api/campaigns/{{campaignId}}
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"name":"Winter recruitment","club":"ClubFlow Demo","description":"Recruit winter volunteers","opensAt":"2026-11-08","closesAt":"2026-11-09","instructions":"Choose a position and provide a sample PDF.","departments":[{"id":"{{departmentId}}","name":"Editorial","positions":[{"id":"{{positionId}}","title":"Editor","description":"Edit club stories.","requirements":"Work with a team.","quota":2}]}]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"campaign":{"id":"{{campaignId}}","name":"Winter recruitment","club":"ClubFlow Demo","description":"Recruit winter volunteers","opensAt":"2026-11-08","closesAt":"2026-11-09","instructions":"Choose a position and provide a sample PDF.","departments":[{"id":"{{departmentId}}","name":"Editorial","positions":[{"id":"{{positionId}}","title":"Editor","description":"Edit club stories.","requirements":"Work with a team.","quota":2}]}],"state":"Draft","locked":false}}
```

```http
POST /api/campaigns/{{campaignId}}/publish
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"campaign":{"id":"{{campaignId}}","name":"Winter recruitment","club":"ClubFlow Demo","description":"Recruit winter volunteers","opensAt":"2026-11-08","closesAt":"2026-11-09","instructions":"Choose a position and provide a sample PDF.","departments":[{"id":"{{departmentId}}","name":"Editorial","positions":[{"id":"{{positionId}}","title":"Editor","description":"Edit club stories.","requirements":"Work with a team.","quota":2}]}],"state":"Published","locked":false}}
```

## PA3 demo milestones

Both operations below require Executive, a campaign ID, no query and no body. Success is `200 {campaignId:string,today:string}`. They advance one mock date monotonically in Asia/Ho_Chi_Minh, use calendar-day arithmetic and are idempotent. They never mutate published dates, decide an application, confirm a draft, submit feedback or publish a result. These operations describe the PA3 demonstration. A production provider's timeline policy is a separate decision.

### `POST /api/campaigns/:id/demo/close-applications`

Requires the currently discoverable Published campaign and a date on or after its opening date. Advances to at least the day after `closesAt`. Returns 409 on a Draft, pre-opening date, nonselected campaign or confirmed lock. See the [replay request after open submission](05-applications.md#closed-submission).

### `POST /api/campaigns/:id/demo/complete-interviews`

Requires a confirmed schedule for the campaign identified by `:id`, including a superseded campaign. Advances to at least the day after its scheduled interview date. Returns 409 when the schedule is missing or unconfirmed, or advancing time would pass the closing date of a different discoverable campaign that has not closed. This guard includes seeded confirmed campaigns. A no-op repeat never moves time backwards. The confirmed timetable stays read-only. See the [replay request after B confirmation](08-interviews.md#complete-the-demo-interview-session).

## Changes

- 2026-11-29 — Proposed C1 public projection. Member A owns campaign writes.
- 2026-11-30 — Drafted Executive editor, publication and demo timeline operations. The public DTO is unchanged.

P8 correction draft (2026-11-30): active-campaign/time guards and distinct-applicant semantics are specified before implementation. Named B review and staging checkpoint remain pending; original B example pairs are preserved.
- 2026-11-30 — Draft updates and publication return 400 with a closesAt field error if the saved interview date is on or before the proposed closing date. A saved setup requires a closing date. Refused writes preserve both records.
