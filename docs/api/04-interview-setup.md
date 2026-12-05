# Interview setup

`Slot` is `{id:string,start:string,end:string}` with `HH:mm` times. `Setup` has `date` (after application closure), integer `durationMinutes` (`15`, `20`, or `30`), `slots:Slot[]`, `selectedRoomIds:string[]`, and `interviewers` (array of `{id:string,positionIds:string[],slotIds:string[]}`). Use unique IDs per list; slot IDs referenced by interviewers must exist in that setup. Slots are on the one interview date with duration equal to `durationMinutes`. Changing setup marks an existing draft stale if any setting changes. Room and interviewer catalogues reference seeded entities; this resource never creates those entities. The `:id` path identifies the campaign; no query parameters apply.

### Mock room availability for a new campaign (proposed)

For a campaign created through the Executive API, each selected catalogue room is available during that campaign's configured club slots on its saved interview date. Adjacent slots may cover an interval without a gap. Unselected rooms are ineligible. Apply this derived availability to generation, editing and confirmation. A setup change invalidates the affected draft as documented. Keep the original dated room availability for `recruitment-2026`; selecting or saving rooms in another campaign cannot change it. This PA3 mock rule adds no endpoint, request field or room editor. Room, applicant and interviewer overlaps still block confirmation.

## `GET /api/campaigns/:id/interview-setup`

Executive. No body. `200`: `{setup:Setup,roomCatalogue:[{id:string,name:string}],interviewerCatalogue:[{id:string,name:string}],locked:boolean}`. `401`, `403`, `404` or `500` as defined in the index.

For a newly created campaign before its first setup save, return the same wrapper and catalogues with `setup:null` and `locked:false`. Applicant slot reads on a Published campaign with no saved setup return `{date:null,durationMinutes:null,slots:[]}` to signal that there is no availability to select. Seeded and configured campaigns retain the existing field types.

```http
GET /api/campaigns/recruitment-2026/interview-setup
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"setup":{…},"roomCatalogue":[…],"interviewerCatalogue":[…],"locked":false}
```

## `PUT /api/campaigns/:id/interview-setup`

Executive. Full `Setup` body; every field is required, arrays may be empty, IDs must resolve to the corresponding existing record. `200` returns the same shape as GET. `400` includes field errors for invalid date/duration/slot or unknown IDs. `409` applies after confirmation or if the update removes a referenced slot or changes its date or time interval. `401`, `403`, `404`, `500` also apply.

```http
PUT /api/campaigns/recruitment-2026/interview-setup
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"date":"2026-11-07","durationMinutes":20,"slots":[{"id":"slot-0900","start":"09:00","end":"09:20"},{"id":"slot-0920","start":"09:20","end":"09:40"},{"id":"slot-0940","start":"09:40","end":"10:00"},{"id":"slot-1000","start":"10:00","end":"10:20"},{"id":"slot-1020","start":"10:20","end":"10:40"},{"id":"slot-1040","start":"10:40","end":"11:00"}],"selectedRoomIds":["room-c101","room-c102"],"interviewers":[{"id":"interviewer-mai","positionIds":["content-creator"],"slotIds":["slot-0900","slot-0920","slot-0940","slot-1000","slot-1020","slot-1040"]},{"id":"interviewer-bao","positionIds":["communications"],"slotIds":["slot-0900","slot-0920","slot-0940","slot-1000","slot-1020","slot-1040"]},{"id":"interviewer-linh","positionIds":["content-creator","communications"],"slotIds":["slot-0900","slot-0920","slot-0940","slot-1000","slot-1020","slot-1040"]}]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"setup":{…},"roomCatalogue":[…],"interviewerCatalogue":[…],"locked":false}
```

## `GET /api/campaigns/:id/slots`

Executive or Applicant. No body. `200`: `{date:string,durationMinutes:number,slots:Slot[]}`; no private interviewer details. `401`, `403`, `404` (including non-public campaign for Applicant), `500`.

```http
GET /api/campaigns/recruitment-2026/slots
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"date":"2026-11-07","durationMinutes":20,"slots":[…]}
```

### Replay setup for the new campaign

After the seeded B examples on this page, configure the newly published campaign from the earlier campaign resource. The example uses one available slot for the new application. The old campaign's setup and revision stay intact.

```http
PUT /api/campaigns/camp-2/interview-setup
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"date":"2026-11-10","durationMinutes":20,"slots":[{"id":"slot-0900","start":"09:00","end":"09:20"}],"selectedRoomIds":["room-c101"],"interviewers":[{"id":"interviewer-mai","positionIds":["pos-3"],"slotIds":["slot-0900"]}]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"setup":{"date":"2026-11-10","durationMinutes":20,"slots":[{"id":"slot-0900","start":"09:00","end":"09:20"}],"selectedRoomIds":["room-c101"],"interviewers":[{"id":"interviewer-mai","positionIds":["pos-3"],"slotIds":["slot-0900"]}]},"roomCatalogue":[…],"interviewerCatalogue":[…],"locked":false}
```

## Changes

- 2026-11-29 — Proposed atomic setup DTO and applicant slot projection.
- 2026-11-30 — Proposed empty setup projections for newly created campaigns and added one isolated setup example. Seeded and configured responses are unchanged.

- 2026-11-30 — Proposed deriving room availability from saved club slots for new campaigns, preserving the original seeded room windows. Pending named Member B review.
- 2026-11-30 — Setup writes return 409 if they change the date or interval of a slot referenced by an application. This extends the existing deletion guard to same-ID edits. Refused writes preserve the setup and schedule revision.
- 2026-12-05 — PA4 Go backend alignment: bound deterministic freshly-seeded IDs (`camp-2`, `pos-3`) for `tools/contract-check.mjs`.
