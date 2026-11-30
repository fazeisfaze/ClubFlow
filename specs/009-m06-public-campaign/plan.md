# M06 — Public Campaign

## Implementation boundary

- Target: Public campaign detail → Apply link. Dependency handoff: A: M03–M05 campaign/position data and M02/M10 sign-in/application destination.
- Contract input/output: see [spec](spec.md); coordinate the relevant resource in `docs/api/` before connecting consumers. M01 supplies transport; M17 may use an internal interface behind draft responses.
- Fixtures: use [the shared fixture](../../checks/shared-fixtures.md) in `mock/data/`; simulate changes in process. No SQL, migrations or transactions in this milestone.
- Test the contract projection through the mock; exercise the built public route with Playwright at 360, 768 and 1280 px. During migration the route is `/#/public`. The eventual team router must preserve the selected campaign and position when connecting Apply to Member A's sign-in and application routes.
- Risk: Agree on A's return-to application route and unavailable-campaign response. Until resolved, keep fixture-dependent work isolated. If integration fails, revert the module's consumer independently; do not change the shared contract to hide a failure.
