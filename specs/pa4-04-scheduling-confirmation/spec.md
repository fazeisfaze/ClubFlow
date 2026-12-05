# Specification: PA4-04 Interview Schedule Generation, Conflict Validation & Confirmation

**Module IDs:** M16, M17, M18, M19  
**Constitutional Authority:** `.specify/memory/constitution.md` (Articles II, IV, VI, VIII, IX)  
**HTTP Contract:** `docs/api/07-schedules.md`  
**Mappings:** C8/F8, C9/F9, R5, R6, R7

## 1. Business Problem & Actors
Executives generate a deterministic draft interview schedule for shortlisted applications, resolve unassigned/conflicting slots via manual edits, save working drafts, confirm the schedule atomically, and export `schedule.csv`.
- **Actors:** `Executive` only (all 6 endpoints in `07-schedules.md`).

## 2. Typed Inputs & Outputs
- `POST /api/campaigns/:id/schedule/generate`: `{date, windowStart, windowEnd, durationMinutes}` -> `200 ScheduleDTO`, `400` invalid settings, `409` no shortlisted apps or confirmed lock.
- `GET /api/campaigns/:id/schedule`: `200 ScheduleDTO` or `404` if none exists.
- `PATCH /api/schedules/:id/assignments/:assignmentId`: `{start, interviewerId, roomId}` -> `200 ScheduleDTO` (revalidates ALL rows, increments `revision`).
- `POST /api/campaigns/:id/schedule/save`: `200 ScheduleDTO` (409 if stale or confirmed).
- `POST /api/campaigns/:id/schedule/confirm`: `{revision}` -> `200 ScheduleDTO` (status `CONFIRMED`), or `409` with `details.currentSchedule` (revision mismatch) or `details.blockers` (`{applicationId, reason}[]`).
- `GET /api/campaigns/:id/schedule.csv`: `200 text/csv; charset=utf-8` (`applicationId,applicant,position,date,start,end,interviewer,room,status`).

## 3. Domain Invariants (R5, R6, R7)
- **R5 (Deterministic Generation):** Visit shortlisted applications in ascending `applicationId`; pick first configured club slot start inside `[windowStart, windowEnd]` with `start + durationMinutes <= windowEnd`, first qualified & available interviewer (by ID asc), first available selected room (by ID asc), avoiding both intra-draft and cross-campaign confirmed overlaps. If none fits, keep `UNASSIGNED` with specific reason (never reject application).
- **R6 (Overlap Revalidation):** Overlap predicate `a.start < b.end && b.start < a.end` on same date for same `applicantId` OR `interviewerId` OR `roomId`. Touching boundaries (`09:20` == `09:20`) are NOT conflicts. Both overlapping rows become `CONFLICT` with `conflicts: [{kind, otherApplicationId}]`. Unqualified/unavailable manual edit becomes `UNASSIGNED` with specific reason.
- **R7 (Atomic Confirmation & Freeze):** Requires `revision` match, `!stale`, applications closed (`today > closesAt`), zero `SUBMITTED` (unreviewed) applications, >=1 shortlisted application, every shortlisted application validly assigned, zero `UNASSIGNED`, zero `CONFLICT` (including cross-campaign confirmed overlaps). On success, atomically marks schedule `CONFIRMED` and all rows `CONFIRMED`, locking campaign, setup, screening, and schedule writes with `409`.

## 4. Acceptance Scenarios (Given / When / Then)
- **Given** shortlisted apps with valid setup, **When** Executive generates schedule, **Then** only `SHORTLISTED` apps appear, each with valid interviewer/room/time or `UNASSIGNED` with reason (R5).
- **Given** A01 at `09:00–09:20`, **When** Executive edits A02 (same applicant) to `09:00–09:20`, **Then** both A01 and A02 become `CONFLICT` naming each other (R6).
- **Given** draft `S01` has overlapping A01/A02 and unassigned A04, **When** Executive calls `POST /schedule/confirm`, **Then** `409` returns `details.blockers` naming A01, A02, A04 and schedule remains `DRAFT` (R7).
- **Given** all blockers are resolved and confirmed, **When** Executive tries to edit campaign, screening, setup, or schedule, **Then** `409 STATE_CONFLICT` is returned (R7).

## 5. Non-Goals & Definition of Done
- **Non-Goals:** Multi-day schedules, external calendar sync.
- **DoD:** Pure domain unit tests + `TestR5`, `TestR6`, `TestR7` HTTP/PostgreSQL tests + `07-schedules.md` replay pass 100%.
