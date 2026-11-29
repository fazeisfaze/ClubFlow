# Implementation Plan: M01 — API Transport

## Implementation boundary

- Target: client/src/lib/api; shared request and error handling. Dependency handoff: A: M00 route guards and M02 token context; all resource contracts → every client module.
- Contract input/output: see [spec](spec.md) and the shared HTTP interface in [contract PR #4](https://github.com/fazeisfaze/ClubFlow/pull/4). M01 supplies transport without adding endpoints. With A, settle token injection and 401 handling without importing role routing into the transport.
- Fixtures: use [the shared fixture](../../checks/shared-fixtures.md) in `mock/data/`; simulate changes in process. No SQL, migrations or transactions in this milestone.
- Test path validation, JSON and FormData handling, authenticated binary downloads, failure response parsing and cancellation with an injected fetch. Then run a consuming route against all four modes, including error-to-normal Retry and session isolation.
- Risk: Agree with A on the auth hook and how a 401 invalidates the session. Until resolved, keep fixture-dependent work isolated. If integration fails, revert the module's consumer independently; do not change the shared contract to hide a failure.
