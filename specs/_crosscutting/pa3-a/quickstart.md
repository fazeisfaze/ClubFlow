# PA3 setup and verification quickstart

**Prepared** 2026-11-30 · **Scope** Commands available in the checkout and the planned A verification gates

## Start the current app

Use Node 24 to match CI. Install from the lockfile while network access is available if packages are absent. For the app alone run these from the repository root. Keep the mock and Vite preview in separate terminals.

```powershell
npm --prefix client ci
node mock/server.mjs
```

```powershell
npm --prefix client run build
npm --prefix client run preview
```

For development use `npm --prefix client run dev`. The Node-only mock needs no package install and defaults to port 3001. Both Vite dev and preview proxy relative `/api` to `http://localhost:3001`. `PORT` can override the mock port, but adjust a local proxy or use the browser script's temporary proxy when using another port. The grader serves the committed `client/dist` with its local mock. Verify the production build with outside requests blocked.

## Fictional demo accounts

| Role | Handle | Sign-in |
| --- | --- | --- |
| Executive | `exec` | `exec@clubflow.test` / `exec-demo` |
| Applicants | `studenta`, `studentb` | `studenta@clubflow.test` / `studenta-demo`; `studentb@clubflow.test` / `studentb-demo` |
| Interviewers | `int-content`, `int-comms`, `int-flex` | Use `<handle>@clubflow.test` / `<handle>-demo` |

Start with `/#/public` or `/#/signin`. The default seed is `recruitment-2026` with applications closed on 30 October, interview date 7 November and mock date 8 November 2026. Seeded interview detail requires confirming the schedule under Executive first. Result detail requires recording and publishing an eligible decision. The built baseline hands off from Apply to a placeholder. Full A behavior requires later implementation. [Existing routes and prerequisites](../../../FRONTEND.md)

## Commands available today

Scripts in `scripts/` and GitHub CI use root dependencies. Root `npm ci` installs those dependencies. `npm run build` at root delegates configuration to the client and produces `client/dist`. Client lint/test/formatter scripts delegate the command to the root.

```powershell
npm ci
npm run lint
npm run format:check
npm test
npm run build
npm run test:browser
```

The browser checks require Playwright Chromium and the HTML checker requires Java. Where Chromium is already installed, set `BROWSER_EXECUTABLE` to its executable. To provision Playwright's browser before an offline run, use `npx --no-install playwright install chromium`. CI uses `--with-deps` on Ubuntu. The repository's CI runs its root browser script and verifies lint, style, tests and build. The workflow runs on pushes and currently filters pull requests to `main`. Record the actual run for the reviewed revision when using a staging-targeted PR.

Run the existing B production smokes against the built app from the repository root. These scripts start their own mock and preview and block non-local browser requests.

```powershell
node scripts/check-public-campaign.mjs
node scripts/check-pa3.mjs
$env:PA3_CHECK = 'generate'
node scripts/check-pa3.mjs
Remove-Item Env:PA3_CHECK
foreach ($pa3Mode in @('slow', 'empty', 'error')) {
  $env:MOCK_MODE = $pa3Mode
  node scripts/check-pa3.mjs
}
Remove-Item Env:MOCK_MODE
```

Use a fresh normal process for every independent seed run. In manual error mode start `$env:MOCK_MODE='error'` with the same port used by preview, sign in, and open a data screen. Stop and restart the mock in normal mode on the same port. Press Retry in the same tab, with no page reload or login. The restart resets fixture data and retains valid demo tokens.

## Known verification limitations

- P1 observed nine local formatter warnings. Capture the current exact output if it recurs. [Baseline audit](../../../checks/pa3-a-baseline.md)
- The 22 committed B HTTP examples passed with an explicit replay request count. The expanded contract draft has 44 examples. The existing HTTP runner fails on the mixed CRLF and multipart example format and does not yet capture returned IDs. The test command is available today. Its successful integrated contract outcome depends on the runner and provider tasks. [Contract review](../../../checks/pa3-contract-review.md)
- P6 writes the plan. Build, app smoke and viewport scenarios were not rerun in this step.

## Planned A verification

Proposed `tests/pa3-a-mock.test.mjs` adds HTTP behavior assertions after the contract checkpoint. Proposed `scripts/check-pa3-a.mjs` uses the built app and shares the B smoke infrastructure. These file paths do not exist yet. Run their target assertions first as RED, then verify the green implementation, record exact commands and repeat the relevant B smokes.

For the integrated production verification use the [walkthrough and mode/role/width matrix](plan.md). Keep a single mock instance for the new campaign from creation through publish, submission, closure, screening, confirmation, assessment and result. Use a separate fresh instance for the [ordered contract replay](../../../checks/pa3-contract-review.md). Preserve generated HTML and screenshots, and run the existing Nu HTML checker on rendered pages before recording evidence.

## Planned component command

After reviewed tooling preparation, `npm run test:client` runs Vitest with React Testing Library and jsdom. The script is not installed yet. Every frontend RED/GREEN retains production browser checks; root CI must run component tests before verification is complete.
