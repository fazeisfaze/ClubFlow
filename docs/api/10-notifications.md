# Applicant notifications

## `GET /api/notifications`

Applicant only. No path/query parameters or body. `200`: `{notifications:Notification[]}` (newest first). A notification has string `id`, `applicationId`, `positionId`, `publishedAt`, and `decision` (`PASS` or `FAIL`). Only the authenticated applicant's notices are included; no draft results or private screening details. `401`, `403` or `500` use the common error shape.

```http
GET /api/notifications
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"notifications":[{"id":"…","applicationId":"A01","positionId":"content-creator","decision":"PASS","publishedAt":"…"}]}
```

## Changes

- 2026-11-29 — Proposed owner-scoped in-app notifications.
