# Plan: PA4-02 Campaign Lifecycle & Interview Setup

## 1. Domain & Service Design
- `server/internal/domain/campaign.go`: pure validation functions for draft vs publish (R1), date ordering (`YYYY-MM-DD`), department/position ID stability checks, and setup validation (`durationMinutes`, slot duration math).
- `server/internal/service/campaign_service.go`: transactional create/update/publish, public projection, demo clock transitions (`close-applications`, `complete-interviews`).
- `server/internal/service/setup_service.go`: transactional `PUT /interview-setup` checking confirmed lock, referenced slot immutability, and invalidating existing draft schedule (`stale=true`, `revision++`).

## 2. Persistence & Transactions
- `campaigns`, `departments`, `positions` updated atomically inside a single `pgx.Tx`; preserving stable IDs for existing rows and rejecting orphan deletion if referenced by applications/setup.
- `interview_setups`, `club_slots`, `setup_rooms`, `setup_interviewers`, `setup_interviewer_positions`, `setup_interviewer_slots` replaced atomically inside a `pgx.Tx`.

## 3. Verification
- Real HTTP + PostgreSQL integration tests for R1 (missing fields, `closesAt < opensAt`, `quota <= 0`), single active campaign guard, setup validation, slot edit lock, and `02-campaigns.md`/`04-interview-setup.md` replay.
