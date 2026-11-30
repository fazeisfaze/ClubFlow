# M19 — Schedule Confirmation

## Implementation boundary

- Target: Executive schedule / Approve & Confirm Schedule summary. Dependency handoff: M17 evaluated rows, M18 saved draft, A: M03 campaign closure/M15 completed screening → M12 and M20 personal schedules.
- Contract input/output: see [spec](spec.md); coordinate the relevant resource in `docs/api/` before connecting consumers. M01 supplies transport; M17 may use an internal interface behind draft responses.
- Fixtures: use [the shared fixture](../../checks/shared-fixtures.md) in `mock/data/`; simulate changes in process. No SQL, migrations or transactions in this milestone.
- Test the two scenarios first with Node mock/contract tests for wire behavior and Vitest/RTL for the visible behavior. Run the built route or consuming route against the four modes. Check the shared [delivery gates](../PA3-member-B.md).
- Risk: Agree with A how to move from accepting applications to closed during the demo without using the machine date. Until resolved, keep fixture-dependent work isolated. If integration fails, revert the module's consumer independently; do not change the shared contract to hide a failure.
