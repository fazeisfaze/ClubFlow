# Application results

`Result`: `{applicationId:string,decision:"PASS"|"FAIL",publishedAt:string|null}`. Application paths use application IDs; the publication path takes a campaign ID. No query parameters apply. Every endpoint may return `401`, `403`, `404` or `500`. Applicants see only published results belonging to their own applications. Screening rejection stays visible in [My Applications](05-applications.md) and is not a Pass/Fail result. Additional rejection messaging is outside the current contract.

## `GET /api/campaigns/:id/results`

Executive. No body. `200`: `{applications:ResultRow[]}` for confirmed interviews; until confirmation the list is empty. Each row contains strings `applicationId`, `applicant`, `position`, nullable `assessment` (`{feedback:string,submittedAt:string}`) and nullable `result` (`Result`). This projection supplies the results screen on direct entry and identifies which applications still await assessment.

```http
GET /api/campaigns/recruitment-2026/results
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"applications":[…]}
```

## `PATCH /api/applications/:id/result`

Executive. JSON requires `decision` (`PASS` or `FAIL`). `200`: recorded `Result`, initially unpublished. `400` for invalid decision. `409` for missing assessment or already published result. The assessment gate and post-publication immutability are proposed for peer review.

```http
PATCH /api/applications/A01/result
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision":"PASS"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"applicationId":"A01","decision":"PASS","publishedAt":null}
```

## `POST /api/campaigns/:id/results/publish`

Executive. JSON requires `applicationId` (existing string in this campaign) and `expectedDecision` (`PASS` or `FAIL`, as last reviewed). `200`: published `Result`; records one in-app notification for its applicant. A retry with the same decision returns the existing result without an additional notice. `400` for bad body; `404` for an ID outside the campaign; `409` for no recorded decision or a decision that differs from the expected value. A mismatch returns `details.currentResult` and makes no changes.

```http
POST /api/campaigns/recruitment-2026/results/publish
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"applicationId":"A01","expectedDecision":"PASS"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"applicationId":"A01","decision":"PASS","publishedAt":"…"}
```

## `GET /api/applications/:id/result`

Executive or owning Applicant. No body. `200`: `{result:Result|null}`. Applicant receives a null result while unpublished; other applicants cannot tell if the application exists (`404`).

```http
GET /api/applications/A01/result
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"result":{"applicationId":"A01","decision":"PASS","publishedAt":"…"}}
```

## Changes

- 2026-11-29 — Proposed per-application recording, publication and visibility.
- 2026-11-29 — Publication requires the decision the Executive reviewed.
- 2026-11-30 — Clarified the distinction between screening status and an assessed recruitment result. The B result behavior and replay are unchanged.
