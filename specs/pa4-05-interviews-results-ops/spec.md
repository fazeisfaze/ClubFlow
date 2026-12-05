# Specification: PA4-05 Assigned Interviews, Assessments, Results, Notifications & Offline Ops

**Module IDs:** M20, M21, M22, M23, PA4 Ops/Docker/Docs  
**Constitutional Authority:** `.specify/memory/constitution.md` (Articles VI, VII, VIII, X, XII)  
**HTTP Contract:** `docs/api/08-interviews.md`, `docs/api/09-results.md`, `docs/api/10-notifications.md`  
**Mappings:** C10/F10, C11/F11, R8, S4

## 1. Business Problem & Actors
After schedule confirmation, interviewers view only their own confirmed interviews, read assigned CVs, and submit exactly one assessment per completed interview. Executives review assessments, record Pass/Fail per application, and publish results, generating in-app notifications for applicants. Operations deliverables ensure offline Docker grading (`go test`, `clubflow-seed`, `clubflow-api`) and complete `BACKEND.md`.
- **Actors:** `Interviewer` (`GET /interviews/mine`, `GET /interviews/:id`, `POST /interviews/:id/assessment`), `Executive` (`GET /campaigns/:id/results`, `PATCH /applications/:id/result`, `POST /campaigns/:id/results/publish`, `GET /applications/:id/result`), `Applicant` (`GET /applications/:id/result`, `GET /notifications`).

## 2. Typed Inputs & Outputs
- `GET /api/interviews/mine`: `200 {interviews: Interview[]}` (confirmed own assignments only; `[]` before confirmation).
- `GET /api/interviews/:id`: `200 InterviewDetail` (+ `cvPath`, `assessment`); `404` if draft or not assigned to caller.
- `POST /api/interviews/:id/assessment`: `{feedback: string (1..2000 trimmed)}` -> `201 Assessment`; `400` invalid feedback, `404` unconfirmed/unassigned, `409` interview not completed (`today <= date`) or duplicate assessment.
- `GET /api/campaigns/:id/results`: `200 {applications: ResultRow[]}` (empty before confirmation).
- `PATCH /api/applications/:id/result`: `{decision: "PASS"|"FAIL"}` -> `200 Result` (`publishedAt: null`); `409` missing assessment or already published.
- `POST /api/campaigns/:id/results/publish`: `{applicationId, expectedDecision}` -> `200 Result` with `publishedAt`, creates 1 notification (idempotent retry); `409` if missing decision or mismatch (`details.currentResult`).
- `GET /api/applications/:id/result`: `200 {result: Result|null}` (Applicant sees `null` while unpublished; other applicants get `404`).
- `GET /api/notifications`: `200 {notifications: Notification[]}` (Applicant's own only, newest first).

## 3. Acceptance Scenarios (Given / When / Then)
- **Given** a confirmed completed interview `I01` assigned to `int-content`, **When** `int-comms` submits assessment, **Then** `404` and nothing stored (R8, S4).
- **Given** `int-content` submits assessment on `I01` once (`201`), **When** `int-content` submits again, **Then** `409` and first assessment remains intact (R8).
- **Given** Executive records `PASS` on A01 and publishes it, **When** `studentA` calls `GET /api/applications/A01/result` and `GET /api/notifications`, **Then** both show `PASS` and zero private screening notes appear (R8, S4).
- **Given** `server/Dockerfile`, **When** built and run with `GOPROXY=off`, **Then** `go test`, `/usr/local/bin/clubflow-seed`, and `/usr/local/bin/clubflow-api` all succeed offline.

## 4. Non-Goals & Definition of Done
- **Non-Goals:** Email/SMS push notifications, notification read/unread toggles, editing published results.
- **DoD:** `TestR8_AssessmentsResultsNotifications` + `TestS4_NoNoteLeakAnywhere` pass; `server/Dockerfile` builds; `BACKEND.md` has all required rubric sections.
