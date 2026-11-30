# M22 — Results

## Implementation boundary

- Target: Executive results form; applicant application detail via M12. Dependency handoff: M21 assessment; ownership from A: M12; publication supplies M23 and C6.
- Contract input/output: see [spec](spec.md); coordinate the relevant resource in `docs/api/` before connecting consumers. M01 supplies transport; M17 may use an internal interface behind draft responses.
- Fixtures: use [the shared fixture](../../checks/shared-fixtures.md) in `mock/data/`; simulate changes in process. No SQL, migrations or transactions in this milestone.
- Test the two scenarios first with Node mock/contract tests for wire behavior and Vitest/RTL for the visible behavior. Run the built route or consuming route against the four modes. Check the shared [delivery gates](../PA3-member-B.md).
- Risk: Ask the product owners about screened-out applications if the team needs a final-result rule for them; cite the public answer. Until resolved, keep fixture-dependent work isolated. If integration fails, revert the module's consumer independently; do not change the shared contract to hide a failure.
