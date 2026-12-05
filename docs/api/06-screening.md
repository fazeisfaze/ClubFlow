# Executive application review and screening

All operations are Executive-only. Paths take opaque nonempty campaign or application IDs. Applies the common 401, 403, 404 and 500 responses. Queries apply only where documented. Use the [shared envelope and date rules](README.md). [Review list](../../specs/016-m13-review-list-statistics/spec.md) · [Review drawer](../../specs/017-m14-review-drawer-private-note/spec.md) · [Screening](../../specs/018-m15-screening-decision/spec.md) · [Review CSV](../../specs/027-m24-csv-export/spec.md)

A `ReviewRow` has string fields `id`, `positionId`, `position`, `applicant` and `submittedAt` (offset timestamp), plus `screeningStatus` (`SUBMITTED`, `SHORTLISTED` or `REJECTED`). `ReviewDetail` adds strings `campaignId`, `studentName`, `studentId`, `studentEmail`, `statement`, `note` and relative protected `cvPath`. An empty note is `""`. For seeded legacy fields absent from the fixture, optional display-only student ID/email strings return `""`. CV access follows [the existing role-scoped contract](08-interviews.md).

## Review query

Unknown, repeated and invalid query parameters return 400 mapped to the parameter. Apply filters, then sort, then page. Matching `q` uses case-insensitive substring search against the applicant display name, student ID, application ID or position title. Sort consistently across pages. For all sort options use application ID ascending for ties.

| Parameter | Type, values and default |
| --- | --- |
| `q` | Trimmed text up to 120 characters. Default empty. |
| `status` | `SUBMITTED`, `SHORTLISTED` or `REJECTED`. Omit for all. |
| `positionId` | Nonempty string identifying a position in this campaign. Omit for all. |
| `sort` | `submittedDesc` (default), `submittedAsc`, `applicantAsc`, or `applicantDesc`. Text sorts use Vietnamese name collation. |
| `page` | Positive one-based integer, default 1. List only. |
| `pageSize` | Integer 1–100, default 20. List only. |

## `GET /api/campaigns/:id/applications`

No body. `200 {applications:ReviewRow[],summary:{total,uniqueApplicants,submitted,shortlisted,rejected},pagination:{page,pageSize,filteredTotal}}`. Counts are nonnegative integers. Summary counts cover the whole campaign. `uniqueApplicants` counts distinct authenticated owner IDs before filtering/pagination; two applications from one owner count as one applicant. Never expose owner IDs. `filteredTotal` counts all matches before pagination. A request past the last page or with zero matches returns an empty array with accurate metadata. For an empty campaign the counts are zero.

```http
GET /api/campaigns/{{campaignId}}/applications?status=SUBMITTED&page=1&pageSize=20
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"applications":[{"id":"{{applicationId}}","positionId":"{{positionId}}","position":"Editor","applicant":"An Nguyễn","screeningStatus":"SUBMITTED","submittedAt":"…"}],"summary":{"total":1,"uniqueApplicants":1,"submitted":1,"shortlisted":0,"rejected":0},"pagination":{"page":1,"pageSize":20,"filteredTotal":1}}
```

## `GET /api/applications/:id`

No body. `200 {application:ReviewDetail}`. Internal notes and identity fields here are Executive-only.

```http
GET /api/applications/{{applicationId}}
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application":{"id":"{{applicationId}}","positionId":"{{positionId}}","position":"Editor","applicant":"An Nguyễn","screeningStatus":"SUBMITTED","submittedAt":"…","campaignId":"{{campaignId}}","studentName":"An Nguyễn","studentId":"DEMO-001","studentEmail":"studenta@clubflow.test","statement":"I want to help the club.","note":"","cvPath":"/api/applications/{{applicationId}}/cv"}}
```

## `PUT /api/applications/:id/screening-note`

JSON requires `note`, a string of up to 2,000 characters. Empty string clears the note. Returns `200 {application:ReviewDetail}`. 400 field errors for invalid note and 409 for a confirmed lock. The mutation affects only the named application's note.

```http
PUT /api/applications/{{applicationId}}/screening-note
Authorization: Bearer {{token:studentA}}
Content-Type: application/json

{"note":"Applicant cannot edit internal notes."}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error":{"code":"FORBIDDEN","message":"…","fields":{},"details":{}}}
```

```http
PUT /api/applications/{{applicationId}}/screening-note
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"note":"Relevant editorial experience."}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application":{"id":"{{applicationId}}","positionId":"{{positionId}}","position":"Editor","applicant":"An Nguyễn","screeningStatus":"SUBMITTED","submittedAt":"…","campaignId":"{{campaignId}}","studentName":"An Nguyễn","studentId":"DEMO-001","studentEmail":"studenta@clubflow.test","statement":"I want to help the club.","note":"Relevant editorial experience.","cvPath":"/api/applications/{{applicationId}}/cv"}}
```

## `PATCH /api/applications/:id/screening`

JSON requires `decision` equal to `SHORTLISTED` or `REJECTED`. Returns `200 {application:ReviewRow}`. 400 for invalid decision and 409 for confirmed lock. Refusals leave state intact. Accepted changes do not update siblings, notes or results. When shortlist membership changes and an existing draft is present, mark that draft stale and advance its revision. An unchanged decision leaves the revision intact. Generation uses only shortlisted applications. [Confirmation rules](07-schedules.md)

```http
PATCH /api/applications/{{applicationId}}/screening
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision":"SHORTLISTED"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application":{"id":"{{applicationId}}","positionId":"{{positionId}}","position":"Editor","applicant":"An Nguyễn","screeningStatus":"SHORTLISTED","submittedAt":"…"}}
```

## `GET /api/campaigns/:id/applications.csv`

No body. Accepts the same search, filter and sort parameters. `page` and `pageSize` are rejected with 400. `200 text/csv; charset=utf-8` with `Content-Disposition: attachment; filename="application-review.csv"`. Include every matching row in selected order, without pagination. Serialize using UTF-8 with a header and proper escaping for commas, quotes and newlines. Treat spreadsheet formula-like user-supplied cells as literal text on export. Zero matches returns only the header. No private notes, CV links or contact details. [Schedule export](07-schedules.md) remains separate.

```http
GET /api/campaigns/{{campaignId}}/applications.csv?status=SHORTLISTED&sort=submittedDesc
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: text/csv; charset=utf-8
Content-Disposition: attachment; filename="application-review.csv"

applicationId,applicant,position,screeningStatus,submittedAt
{{applicationId}},An Nguyễn,Editor,SHORTLISTED,…
```

## Changes

- 2026-11-30 — Drafted Executive list, detail, note, decision and review CSV. Preserves B schedule export and applies B confirmed lock and revision semantics to A writes.

P8 correction draft (2026-11-30): active-campaign/time guards and distinct-applicant semantics are specified before implementation. Named B review and staging checkpoint remain pending; original B example pairs are preserved.

Empty mock mode returns zero summary scalars, no applications and filteredTotal=0. A filter with zero matches in normal mode preserves campaign-wide summary, including uniqueApplicants.
