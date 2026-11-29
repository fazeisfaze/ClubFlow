# Demo authentication

## `POST /api/auth/login`

Anyone. No path/query parameters. Body requires `email` (email string, at most 254 characters) and `password` (nonempty string, at most 128 characters). Success `200`: `{token:string,user:{id:string,name:string,role:"executive"|"applicant"|"interviewer"}}`. `400` for bad fields; `401` for invalid credentials. This request works in all mock modes. Demo tokens remain valid across mock restarts; no production auth claims.

```http
POST /api/auth/login
Content-Type: application/json

{"email":"studenta@clubflow.test","password":"studenta-demo"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"token":"…","user":{"id":"u-studenta","name":"An Nguyễn","role":"applicant"}}
```

## Changes

- 2026-11-29 — Proposed sign-in seam for peer review by Member A.
