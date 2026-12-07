# Specification: PA4-03 Applications, Safe CV Upload & Executive Screening

**Module IDs:** M10, M11, M12, M13, M14, M15, M24  
**Constitutional Authority:** `.specify/memory/constitution.md` (Articles II, IV, VI, VII, VIII)  
**HTTP Contract:** `docs/api/05-applications.md`, `docs/api/06-screening.md`, `docs/api/08-interviews.md` (CV read)  
**Mappings:** C5/F5, C6/F6, C7/F7, R2, R3, R4, R7, S1, S4, S5

## 1. Business Problem & Actors
Applicants submit independent per-position applications with PDF CVs and track their own applications. Executives search, filter, sort, paginate, review, annotate with private notes, shortlist/reject individual applications, and export review CSVs.
- **Actors:** `Applicant` (`POST /campaigns/:id/applications`, `GET /applications/mine`, `GET /applications/:id/cv`), `Executive` (review list/detail/note/screening/CSV, CV), `Interviewer` (CV for confirmed assigned interview only).

## 2. Typed Inputs & Outputs
- `POST /api/campaigns/:id/applications`: `multipart/form-data` (total cap `6,000,000` bytes -> `413 PAYLOAD_TOO_LARGE`) with `positionId`, `studentName` (<=120), `studentId` (<=40), `studentEmail` (<=254), `statement` (<=300 whitespace tokens, <=12,000 chars), `slotIds` (JSON array 1..96 distinct valid campaign slot IDs), `cv` (PDF <= `5 * 1024 * 1024` bytes, magic bytes `%PDF-`). Returns `201 {application: OwnedApplication}`.
- `GET /api/applications/mine`: `200 {applications: OwnedApplication[]}` newest first, tie-break ID asc.
- `GET /api/campaigns/:id/applications`: query `q`, `status`, `positionId`, `sort` (`submittedDesc`|`submittedAsc`|`applicantAsc`|`applicantDesc`), `page`, `pageSize` -> `200 {applications: ReviewRow[], summary, pagination}`.
- `GET /api/applications/:id`, `PUT /api/applications/:id/screening-note`: `200 {application: ReviewDetail}` (Executive only).
- `PATCH /api/applications/:id/screening`: `{decision: "SHORTLISTED"|"REJECTED"}` -> `200 {application: ReviewRow}`.
- `GET /api/campaigns/:id/applications.csv`: `200 text/csv; charset=utf-8`, rejects `page`/`pageSize` with `400`, formula-injection-safe CSV, zero private notes.
- `GET /api/applications/:id/cv`: `200 application/pdf` to Executive, owning Applicant, or confirmed assigned Interviewer; `401` anonymous, `404` unauthorized caller.

## 3. Domain Rules & Security Controls
- **R2 & S5:** Validate `%PDF-` magic header AND exact byte limit (`<= 5,000,000` per contract / `<= 5 MiB` rubric; reject `5 MiB + 1`), ignore hostile filename (`../../index.js`), generate random UUID storage key inside `UPLOAD_DIR`, write file only after validation and delete file if DB tx fails.
- **R3:** Unique `(campaign_id, position_id, applicant_user_id)` enforced in both service and PostgreSQL unique index; duplicate returns `409 DUPLICATE_APPLICATION` with `details.existingApplicationId`. Different position in same campaign is allowed.
- **R4:** Screening decision and private note target only `applicationId` — mutating A01 never alters A02 or its note. Changing shortlist membership invalidates any existing draft schedule (`stale=true`, `revision++`).
- **S1 & S4:** Allowlisted sort/filter SQL; parameterized `$1` queries; screening notes never appear in any Applicant/Interviewer response or CSV.

## 4. Acceptance Scenarios (Given / When / Then)
- **Given** a 5 MiB + 1 byte file or HTML file named `cv.pdf`, **When** Applicant submits, **Then** `400`/`413` is returned and zero DB rows or files in `UPLOAD_DIR` are created (R2, S5).
- **Given** a valid PDF named `../../index.js`, **When** Applicant submits, **Then** `201` succeeds and file is stored under a random safe key inside `UPLOAD_DIR` (S5).
- **Given** Student A already has A01 (Content), **When** Student A applies for Content again, **Then** `409 DUPLICATE_APPLICATION` with `details.existingApplicationId == "A01"` (R3).
- **Given** Executive shortlists/rejects or edits note on A01, **When** inspecting A02, **Then** A02 status and note are completely unchanged (R4).
- **Given** `studentB` requests `GET /api/applications/A01/cv`, **Then** `404` is returned; anonymous returns `401` (S4).

## 5. Non-Goals & Definition of Done
- **Non-Goals:** S3/R2 cloud upload, AI CV parsing, university email verification.
- **DoD:** `TestR2`, `TestR3`, `TestR4`, `TestS4`, `TestS5` pass against PostgreSQL 17 and `05-applications.md` / `06-screening.md` replay passes cleanly.
