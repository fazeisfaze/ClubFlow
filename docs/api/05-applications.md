# Applicant submissions and dashboard

These operations are Applicant-only. The actor comes from the Bearer token. No client-provided owner ID is accepted. Campaign IDs are opaque nonempty strings. No query parameters. Applies common 401, 403 and 500 responses. [Shared rules](README.md) · [M10](../../specs/013-m10-application-submission/spec.md) · [M11](../../specs/014-m11-cv-upload-access/spec.md) · [M12](../../specs/015-m12-my-applications/spec.md)

`OwnedApplication` contains strings `id`, `campaignId`, `positionId`, `position`, `submittedAt` (offset timestamp), and `screeningStatus` (`SUBMITTED`, `SHORTLISTED` or `REJECTED`). `interview` is null or `{date,start,end,room}` with local date, time and room strings for a confirmed own interview. `result` is null or the published [Result](09-results.md). Before confirmation or publication, the corresponding projection is null. Omit private notes, draft decisions, unrelated records and raw CV contents.

## `POST /api/campaigns/:id/applications`

Submit `multipart/form-data` with one part per field. Each field is required. Text is UTF-8 and trimmed. Unknown or repeated fields receive 400. Resolve the target position and availability against this campaign. Cap total HTTP body at 6,000,000 bytes and return 413 if exceeded. The application PDF part retains the smaller 5,000,000-byte limit.

| Part | Type and limits |
| --- | --- |
| `positionId` | Nonempty string. Must belong to the target campaign. |
| `studentName` | Nonblank string, at most 120 characters. |
| `studentId` | Nonblank string, at most 40 characters. Demo data only. |
| `studentEmail` | Email string of at most 254 characters. It is application contact data. The mock does not verify a university account. |
| `statement` | Nonblank text, at most 300 tokens split on Unicode whitespace after trim and at most 12,000 characters. |
| `slotIds` | JSON array encoded as one text part, containing 1–96 distinct nonempty string IDs from the campaign's Applicant-visible setup. |
| `cv` | One nonempty file part with media type `application/pdf`, a case-insensitive `.pdf` filename suffix, and at most 5,000,000 bytes. Mock validates these indicators and serves its fictional sample for accepted attachments. The mock may discard uploaded bytes. |

`201 {application:OwnedApplication}`. Duplicate means the same authenticated Applicant, campaign and position. After auth and target validation, an existing matching application returns 409 `DUPLICATE_APPLICATION` with `details.existingApplicationId:string` before checking the application window. For other submissions to a nonselected campaign, outside the inclusive open/close dates or on a confirmed campaign, return 409 `STATE_CONFLICT` with no new record. Unknown or hidden draft campaigns return 404. A wrong position or slot, an invalid statement or an oversized/non-PDF part within the total-body bound returns 400 with associated field errors, such as `slotIds[0]` or `cv`. Refused writes create no application or CV reference. CV downloads reuse [the existing protected CV read](08-interviews.md).

### Open submission

Run from the repository root after the new setup example. Substitute the replay bindings and set `BASE_URL`, for example `http://127.0.0.1:3001`. Capture `applicationId` from this response.

```sh
curl -sS -i "$BASE_URL/api/campaigns/{{campaignId}}/applications" \
  -H 'Authorization: Bearer {{token:studentA}}' \
  --form-string 'positionId={{positionId}}' \
  --form-string 'studentName=An Nguyễn' \
  --form-string 'studentId=DEMO-001' \
  --form-string 'studentEmail=studenta@clubflow.test' \
  --form-string 'statement=I want to help the club.' \
  --form-string 'slotIds=["slot-0900"]' \
  -F 'cv=@mock/data/sample-cv.pdf;type=application/pdf'
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"application":{"id":"{{applicationId}}","campaignId":"{{campaignId}}","positionId":"{{positionId}}","position":"Editor","screeningStatus":"SUBMITTED","submittedAt":"…","interview":null,"result":null}}
```

### Duplicate application

```sh
curl -sS -i "$BASE_URL/api/campaigns/{{campaignId}}/applications" \
  -H 'Authorization: Bearer {{token:studentA}}' \
  --form-string 'positionId={{positionId}}' \
  --form-string 'studentName=An Nguyễn' \
  --form-string 'studentId=DEMO-001' \
  --form-string 'studentEmail=studenta@clubflow.test' \
  --form-string 'statement=I want to help the club.' \
  --form-string 'slotIds=["slot-0900"]' \
  -F 'cv=@mock/data/sample-cv.pdf;type=application/pdf'
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"DUPLICATE_APPLICATION","message":"An application already exists for this position.","fields":{},"details":{"existingApplicationId":"{{applicationId}}"}}}
```

### Closed submission

Apply the [Executive close milestone](02-campaigns.md#post-apicampaignsiddemoclose-applications) first. The close response date is the day after the new campaign closes. Student B has no application for the new campaign and tests closure independently of the duplicate check.

```http
POST /api/campaigns/{{campaignId}}/demo/close-applications
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"campaignId":"{{campaignId}}","today":"2026-11-10"}
```

```sh
curl -sS -i "$BASE_URL/api/campaigns/{{campaignId}}/applications" \
  -H 'Authorization: Bearer {{token:studentB}}' \
  --form-string 'positionId={{positionId}}' \
  --form-string 'studentName=Bảo Trần' \
  --form-string 'studentId=DEMO-002' \
  --form-string 'studentEmail=studentb@clubflow.test' \
  --form-string 'statement=I want to help the club.' \
  --form-string 'slotIds=["slot-0900"]' \
  -F 'cv=@mock/data/sample-cv.pdf;type=application/pdf'
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"STATE_CONFLICT","message":"This campaign is no longer accepting applications.","fields":{},"details":{}}}
```

## `GET /api/applications/mine`

No body. `200 {applications:OwnedApplication[]}` across the authenticated Applicant's campaigns, submitted newest first with application ID ascending for ties. Returns an empty array if the Applicant has no records. Both seeded and newly submitted positions remain separate. Screening rejection stays visible on its own row with no interview or selection result for that application.

```http
GET /api/applications/mine
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"applications":[{"id":"{{applicationId}}","campaignId":"{{campaignId}}","positionId":"{{positionId}}","position":"Editor","screeningStatus":"SUBMITTED","submittedAt":"…","interview":null,"result":null},"…","…"]}
```

## Changes

- 2026-11-30 — Drafted Applicant multipart submission, duplicate and closed application feedback, and owner-scoped dashboard. Reuses existing slots, CV, confirmed assignments and published outcomes.

P8 correction draft (2026-11-30): active-campaign/time guards and distinct-applicant semantics are specified before implementation. Named B review and staging checkpoint remain pending; original B example pairs are preserved.
