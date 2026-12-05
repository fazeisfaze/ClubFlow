# Assigned interviews, CVs and assessments

All routes require authentication. IDs in paths are strings. No query parameters apply. `401`, `403`, `404` and `500` have the common error shape. Return `404` for unassigned, invisible or unknown resources to callers who otherwise have the right role. No response for applicants or interviewers contains Executive screening notes.

### Complete the demo interview session

Run this [Executive demo milestone](02-campaigns.md) after the seeded B confirmation in the preceding schedule resource and before reading the Interviewer list. The earlier close example moved the global date to 2026-11-10, so completion for the seeded 2026-11-07 interviews leaves that date unchanged.

```http
POST /api/campaigns/recruitment-2026/demo/complete-interviews
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"campaignId":"recruitment-2026","today":"2026-11-10"}
```

### Post-confirmation screening lock

The now-confirmed seeded campaign refuses a [screening decision write](06-screening.md) even from Executive.

```http
PATCH /api/applications/A01/screening
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision":"REJECTED"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"STATE_CONFLICT","message":"…","fields":{},"details":{}}}
```

## `GET /api/interviews/mine`

Interviewer, no body. `200`: `{interviews:Interview[]}`. Each `Interview` has string `id` (assignment ID), `applicationId`, `applicant`, `positionId`, `position`, `date`, `start`, `end`, `room`, and booleans `completed`, `assessed`. Lists contain only the caller's confirmed assignments; before confirmation return `[]`.

```http
GET /api/interviews/mine
Authorization: Bearer {{token:int-content}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"interviews":[…]}
```

## `GET /api/interviews/:id`

Assigned Interviewer, no body; `:id` is the assignment ID. `200`: `Interview` fields plus `cvPath:string` (relative protected `/api` path), and `assessment:Assessment|null`. `Assessment` has string `id`, `assignmentId`, `applicationId`, `feedback`, `submittedAt`.

```http
GET /api/interviews/I01
Authorization: Bearer {{token:int-content}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"I01","applicationId":"A01","applicant":"An Nguyễn","positionId":"content-creator","position":"Content Creator","date":"2026-11-07","start":"09:00","end":"09:20","room":"Phòng C101","completed":true,"assessed":false,"cvPath":"/api/applications/A01/cv","assessment":null}
```

## `GET /api/applications/:id/cv`

Executive, owning Applicant or Interviewer assigned to the confirmed interview for the same application. `:id` is the application ID. No body; `200 application/pdf` returns sample PDF bytes from the mock. The client must fetch with auth; this path is not a public URL.

```http
GET /api/applications/A01/cv
Authorization: Bearer {{token:int-content}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/pdf
```

Student B cannot read the CV for Student A's A01.

```http
GET /api/applications/A01/cv
Authorization: Bearer {{token:studentB}}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error":{"code":"NOT_FOUND","message":"…","fields":{},"details":{}}}
```

## `POST /api/interviews/:id/assessment`

Assigned Interviewer; `:id` is assignment ID. Required JSON `feedback`, string after trimming, 1–2000 characters (proposed limit). `201`: `Assessment`. `400` for invalid feedback; `409` for incomplete or duplicate assessment. A completed interview is one whose confirmed end time has passed on the agreed mock clock. An unconfirmed draft is not readable as an interview; attempts to use its assignment IDs return `404`. Refused requests never store feedback.

```http
POST /api/interviews/I01/assessment
Authorization: Bearer {{token:int-content}}
Content-Type: application/json

{"feedback":"Presented relevant examples and responded clearly."}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"id":"…","assignmentId":"I01","applicationId":"A01","feedback":"Presented relevant examples and responded clearly.","submittedAt":"…"}
```

## Changes

- 2026-11-29 — Proposed C10 and Member A's protected CV seam.
- 2026-11-30 — Added ordered replay checks for demo completion, the confirmed screening lock and unrelated Applicant CV denial. Existing Interviewer and CV projections are unchanged.
- 2026-12-05 — PA4 Go backend alignment: omitted non-JSON PDF body in answer block per `tools/contract-check-README.md`.
