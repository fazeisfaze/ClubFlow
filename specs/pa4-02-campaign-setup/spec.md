# Specification: PA4-02 Campaign Lifecycle & Interview Setup

**Module IDs:** M03, M04, M05, M06, M07, M08, M09  
**Constitutional Authority:** `.specify/memory/constitution.md` (Articles II, IV, VI, VIII)  
**HTTP Contract:** `docs/api/02-campaigns.md`, `docs/api/04-interview-setup.md`  
**Mappings:** C1/F1, C3/F3, C4/F4, R1, R7

## 1. Business Problem & Actors
Visitors discover the active published campaign. Executives create/edit/publish campaigns (with nested departments and positions) and configure interview setup (date, duration, club slots, selected rooms, interviewer qualifications and availability).
- **Actors:** `Visitor` (`GET /api/campaigns/published`), `Executive` (campaign CRUD/publish, demo timeline milestones, interview setup GET/PUT), `Applicant` (`GET /api/campaigns/:id/slots`).

## 2. Typed Inputs & Outputs
- `GET /api/campaigns/published`: `200 {"campaign": PublicCampaign | null}` with `acceptingApplications` computed against current app date (`opensAt <= today <= closesAt` and not locked).
- `POST /api/campaigns`, `GET /api/campaigns/:id`, `PUT /api/campaigns/:id`, `POST /api/campaigns/:id/publish`: `ExecutiveCampaign` with `state` (`"Draft"|"Published"`), `locked` boolean, nested `departments[].positions[]`.
- `POST /api/campaigns/:id/demo/close-applications`, `POST /api/campaigns/:id/demo/complete-interviews`: `200 {"campaignId": string, "today": "YYYY-MM-DD"}`.
- `GET /api/campaigns/:id/interview-setup`, `PUT /api/campaigns/:id/interview-setup`: `{setup, roomCatalogue, interviewerCatalogue, locked}`.
- `GET /api/campaigns/:id/slots`: `{date, durationMinutes, slots}` (no interviewer details).

## 3. State Transitions & Domain Rules
- **R1 (Publish completeness):** Publishing requires nonblank `name`, `club`, `description`, `instructions`, valid `opensAt <= closesAt`, >=1 department with nonblank name, >=1 position per department with nonblank `title`/`description`/`requirements` and integer `quota` in `1..1000`. If setup exists, `closesAt < setup.date`. Invalid publish returns `400 VALIDATION_ERROR` with indexed field keys (e.g. `departments[0].positions[0].quota`) and preserves Draft.
- **Single Active Campaign Guard:** Publishing fails with `409 STATE_CONFLICT` if already Published, locked, or another discoverable Published campaign's window has not ended (`today <= other.closesAt`).
- **Setup Validation & Slot Integrity:** `durationMinutes` in `{15, 20, 30}`, `date > campaign.closesAt`, unique slot IDs matching exact duration, valid room/interviewer/position/slot IDs. Modifying/deleting a slot referenced by an application returns `409 STATE_CONFLICT`. Changing setup marks any existing draft schedule `stale=true` and increments `revision`.
- **R7 Lock:** Confirmed schedule locks campaign edits, publish, and setup writes (`409 STATE_CONFLICT`).

## 4. Acceptance Scenarios (Given / When / Then)
- **Given** a Draft campaign with `quota: 0`, **When** Executive calls `POST /api/campaigns/:id/publish`, **Then** `400` returns `fields["departments[0].positions[0].quota"]` and campaign stays `Draft` (R1).
- **Given** a Draft campaign with `closesAt < opensAt`, **When** Executive publishes, **Then** `400` returns `fields["closesAt"]` and campaign stays `Draft` (R1).
- **Given** a campaign with confirmed schedule, **When** Executive calls `PUT /api/campaigns/:id` or `PUT /api/campaigns/:id/interview-setup`, **Then** `409 STATE_CONFLICT` and DB is unchanged (R7).
- **Given** an Applicant, **When** calling `GET /api/campaigns/:id/slots` on a Published campaign, **Then** `200` returns only `{date, durationMinutes, slots}` with no interviewer or private data.

## 5. Non-Goals & Definition of Done
- **Non-Goals:** Dynamic room creation, multiple simultaneous open campaigns.
- **DoD:** `TestR1_CampaignPublishValidation` and all `02-campaigns.md` / `04-interview-setup.md` contract examples pass against PostgreSQL 17.
