# Local CI validation

Recorded 2026-11-29 for the CI and test foundation. Branch protection has yet to be verified.

[The first hosted frontend job](https://github.com/fazeisfaze/ClubFlow/actions/runs/46247628456/job/141298271251)
failed at browser installation because the pinned Playwright version does not support the
default Ubuntu 26.04 runner. The frontend job now requests Ubuntu 24.04.

| Check | Observed result |
| --- | --- |
| Clean install, Prettier, and ESLint | Passed. ESLint initially detected an unused import in the application review screen. |
| `npm test` | 25 passed. |
| `npm run build` | Passed twice with identical files in `dist/`. |
| `npm run test:browser` | Passed in Microsoft Edge for all three routes at 360, 768, and 1280 px. Nu HTML Checker exited successfully for all nine rendered documents. The run produced nine screenshots and HTML captures under `.cache/browser-check/`. |
| Go formatting, `go vet -tags integration ./...`, and `go build ./...` | Passed. |
| Go unit and PostgreSQL integration tests with `-race` | Passed using PostgreSQL 17 in a disposable local container. An initial race build ran out of space on the Windows temporary drive. Retrying with temporary files and build cache on the workspace drive succeeded. |
| Workflow and PR validation | Actionlint and Bash syntax checks passed. Four local PR metadata examples covered two accepted cases and separate rejections for the branch and title. |

Before implementation, the new readiness unit test returned 404 for both cases. After wiring
the route, the unit and PostgreSQL integration tests verified the expected 200 and 503 responses.
