# Plan: PA4-04 Interview Schedule Generation, Conflict Validation & Confirmation

## 1. Pure Domain Engine (`server/internal/domain/schedule.go`)
- `MergeAvailability(date, slots)` merging adjacent intervals `[start, end)` without gaps.
- `CoversInterval(windows, date, start, end)` checking contiguous coverage.
- `Overlaps(a, b, kind)` implementing strict `a.start < b.end && b.start < a.end`.
- `GenerateSchedule(...)` deterministic first-fit algorithm matching `docs/api/07-schedules.md` and `mock/schedule.mjs`.
- `ReviewSchedule(...)` revalidating every row (availability, qualification, room selection, intra-draft and cross-campaign confirmed overlaps) and computing confirmation blockers.

## 2. Service & Transactional Confirmation
- `server/internal/service/schedule_service.go`: loads campaign + setup + applications + confirmed cross-campaign assignments; persists generated/edited assignments inside `pgx.Tx`; `Confirm` locks schedule row (`SELECT ... FOR UPDATE`), re-runs `ReviewSchedule`, checks `revision`, and atomically transitions schedule + assignments to `CONFIRMED`.

## 3. Verification
- Domain unit tests + explicit-state property checker (`verify/check.mjs` or Go property test) + real PostgreSQL HTTP tests `TestR5_ScheduleGeneration`, `TestR6_EditRevalidation`, `TestR7_ConfirmAndLock`.
