# M18 — Schedule Editor

## Implementation boundary

- Target: Executive schedule / Edit, Resolve, Assign Slot, Save Changes, Export. Dependency handoff: M16–M17 checked rows; A: M24 provides shared CSV behavior; M19 reads saved draft.
- Contract input/output: see [spec](spec.md); coordinate the relevant resource in `docs/api/` before connecting consumers. M01 supplies transport; M17 may use an internal interface behind draft responses.
- Fixtures: use [the shared fixture](../../checks/shared-fixtures.md) in `mock/data/`; simulate changes in process. No SQL, migrations or transactions in this milestone.
- Test the two scenarios first with Node mock/contract tests for wire behavior and Vitest/RTL for the visible behavior. Run the built route or consuming route against the four modes. Check the shared [delivery gates](../PA3-member-B.md).
- Risk: Agree edit-versus-save request boundaries and exported columns with M24. Until resolved, keep fixture-dependent work isolated. If integration fails, revert the module's consumer independently; do not change the shared contract to hide a failure.
