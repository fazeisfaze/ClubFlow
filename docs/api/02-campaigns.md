# Public campaign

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

## Changes

- 2026-11-29 — Proposed C1 public projection. Member A owns campaign writes.
