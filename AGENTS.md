# ClubFlow Project Rules

- Follow the constitution, REQUIREMENT.md, the final project brief and the PA3 rubric. Deliver C1–C11 through app navigation. Preserve PA2 evidence and the ordered compatibility routes `#/campaign`, `#/applications`, `#/schedule`.
- Use React, Vite and locally compiled Tailwind. Keep `client/dist/` in the submission. Use React Router HashRouter after joint D01 review. Manual hash routing does not satisfy PA3. A BrowserRouter migration requires documented approval and deep-link tests. Get approval for dependency changes.
- Use relative `/api` requests through M01 and shared role-aware session state. Use business data from the local mock. Show loading, error with Retry, and meaningful empty states. Use native labeled forms, preserve values on errors, map API field errors, and prevent duplicate submission.
- Use `docs/api/` as the HTTP contract. Report missing endpoints. Frontend-only tasks leave the mock and contract untouched. Review and commit interface changes before provider and consumer changes. Follow Red–Green–Refactor for new behavior and preserve valid tests.
- Preserve fixture dates, identities and totals. Scope applicant data and results by application ownership, executive notes by role, and interviewer CV access by assignment. Schedule only shortlisted applications. Recheck applicant, interviewer, room, qualification and availability conflicts before confirming. Confirmed campaign configuration and schedule are read-only.
- Run `node mock/server.mjs` from the root. The Node-only mock defaults to port 3001 and supports `MOCK_MODE` values `normal`, `slow`, `error`, `empty`. Use `npm ci`, `npm run dev`, `npm run build` and `npm run preview` in `client/`.
- Before submission run root `npm test`, `npm run lint`, `npm run format:check` and `npm run build`. Verify built routes at 360, 768 and 1280 px, direct opens, reload, Back and role guards. Validate rendered HTML. Record actual results in checks, screenshots and AI-LOG.md.
- Base PA3 work on reviewed green staging. Use scoped PRs targeting staging and get peer review and passing CI before merge. Keep evidence and Git chronology intact.
- Exclude CDNs, remote fonts, university-account verification, prohibited template footer text and real student CVs. Report mock limitations accurately. Write submission documents in English. UI text may be Vietnamese.

## PA5 harness and release

- Use the format, lint, test and build commands in [HARNESS.md](HARNESS.md). Keep local instructions aligned with CI and record actual exit statuses. Use [BACKEND.md](BACKEND.md) for Go and PostgreSQL checks.
- Keep secrets, private environment files, real student CVs and applicant data out of prompts, fixtures, Git and the submission. Use migrations for schema changes, disposable databases for checks and real fix commits for verified failures. Never skip or weaken a gate to get a pass.
- Record dated, append-only evidence in `AI-LOG.md`. Obtain the required human approval before a destructive reset, protected merge, consequential live confirmation or publication, final tag or submission.

## Continuous Task Execution Policy

When assigned a complete milestone, feature group, or implementation backlog, the agent MUST continue executing all approved, executable tasks until the applicable Definition of Done is satisfied.

Completion of an individual module, phase, commit, or partial test suite MUST NOT be treated as completion of the assigned milestone.

Ordinary technical failures MUST trigger autonomous diagnosis, implementation, correction, and verification rather than task termination.

Progress reports MUST NOT replace continued implementation.

The agent MUST maintain persistent task state and resume from the next incomplete executable task.

When context becomes limited, the agent MUST record an execution checkpoint containing completed work, current state, remaining tasks, blockers, and the next executable action.

The agent MUST NOT request repeated authorization to continue work already included in the approved task scope.

Only genuine external blockers or hard execution limitations may prevent completion. Blocked tasks MUST be isolated while independent tasks continue.

The agent MUST NOT bypass Specification First, API Contract First, Test-Driven Development, Independent Verification, Evidence Integrity, or Change Control to satisfy continuous execution.

Final completion claims MUST be supported by actual implementation and verification evidence.