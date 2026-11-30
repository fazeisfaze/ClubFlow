# ClubFlow PA3 mock

Run `node mock/server.mjs` from the repository root. No dependency installation is required. The port defaults to 3001; `PORT` can select another port. `MOCK_MODE` supports `normal`, `slow`, `error` and `empty`. Each restart resets data but does not invalidate the demo accounts' tokens. The replay seed represents 8 November 2026 in `Asia/Ho_Chi_Minh`; the application period is over and interviews on 7 November count as completed once confirmed.

Demo logins use `<handle>@clubflow.test` and `<handle>-demo`. Handles: `exec`, `studenta`, `studentb`, `int-content`, `int-comms`, `int-flex`. All are fictional; the PDF is a placeholder. Use `node --test tests/pa3-mock.test.mjs` to replay the contract and exercise mode restarts and application ownership.

The mock serves the integrated PA3 campaign, submission, screening, scheduling,
assessment, result and notification resources in [the HTTP contract](../docs/api/README.md).
To execute the complete 44-example lane and separate original 22-example lane,
run the test command above with `PA3_FULL_REPLAY=1`.

New campaigns have separate setup, draft revision and schedule identity.
Confirmed schedules and published results feed the owning applicant's
dashboard. The process shares demo accounts and one demo clock across campaigns.
It validates upload indicators and serves the fictional PDF. All records reset
when the process restarts.

## Changes

- 2026-11-29 — Added the Node-only mock, seed, protected sample PDF, scheduling adapter and HTTP contract replay.
- 2026-11-29 — Updated the local module imports after moving the React prototype into `client/`; the HTTP contract is unchanged.
- 2026-11-30 — Added Member A draft, submission, owned application, review and screening resources before connecting the integrated screens.
- 2026-11-30 — Scoped generated schedules, confirmation, assessments and results to their campaigns. New campaigns derive room availability from setup slots and keep the seeded S01 identity and date.
