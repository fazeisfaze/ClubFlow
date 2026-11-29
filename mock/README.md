# ClubFlow PA3 mock

Run `node mock/server.mjs` from the repository root. No dependency installation is required. The port defaults to 3001; `PORT` can select another port. `MOCK_MODE` supports `normal`, `slow`, `error` and `empty`. Each restart resets data but does not invalidate the demo accounts' tokens. The replay seed represents 8 November 2026 in `Asia/Ho_Chi_Minh`; the application period is over and interviews on 7 November count as completed once confirmed.

Demo logins use `<handle>@clubflow.test` and `<handle>-demo`. Handles: `exec`, `studenta`, `studentb`, `int-content`, `int-comms`, `int-flex`. All are fictional; the PDF is a placeholder. Use `node --test tests/pa3-mock.test.mjs` to replay the contract and exercise mode restarts and application ownership.

This server implements the merged B contract and its demo login/CV seams. Member A's campaign writes, submissions, screening and applicant dashboard API still need their separate contracts and implementation.

## Changes

- 2026-11-29 — Added the Node-only mock, seed, protected sample PDF, scheduling adapter and HTTP contract replay.
- 2026-11-29 — Updated the local module imports after moving the React prototype into `client/`; the HTTP contract is unchanged.
