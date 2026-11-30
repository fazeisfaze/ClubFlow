# PA3 delivery specification — Member B

**Due: 30 November 2026, 22:00.** The local Member B workflow runs against the mock. See [implemented routes and handoffs](../FRONTEND.md) and [evidence by module](../checks/pa3-member-b.md). B owns six flow steps (C1, C4, C8–C11), comprising twelve business modules, plus the shared transport M01. A owns C2, C3, C5–C7 and the shared router, auth, CV and CSV features. The team is marked on C1–C11 together.

Sources: [Member B assignment](../ClubFlow_PA3_Member_B.md) §§2–6; [final project brief](../ClubFlow-final-project-brief.pdf) §§2–6; [PA3 rubric](../PA3-rubric-react-front-end.pdf) pp. 1–10; [project constitution](../.specify/memory/constitution.md) arts. III–V, XI. The rubric specifies Express for the later swap; the repository proposes Go. Neither is a PA3 deliverable. Keep the HTTP interface independent of that decision.

## Implementation order and handoffs

1. **Use Member B's merged contract.** The owner approved the B contract as the implementation baseline and directed Member A to adapt their consumers later. Member A's submission, duplicate application, campaign/screening writes and applicant dashboard remain separate integration work. See `FRONTEND.md` for the mock clock and recorded design decisions.
2. **Commit the contract first.** `docs/api/README.md`: `/api`, `Authorization: Bearer <token>`, common `error` object (`code`, `message`, `fields`, `details`), status codes and every method/path/role/resource-file entry. Each resource file: typed path/query/body, required fields, limits, success DTO, applicable 400 field errors, 401/403/404/409 and upload limits, and at least one sendable fenced `http` request followed by a fenced `http` response per endpoint. Use `{{token:studentA}}` and the other documented account names. Replay README first, then alphabetical files top to bottom on one fresh mock. End files with `## Changes`; date and explain subsequent mock or contract changes. The module DTO sketches do not replace this contract.
3. **Mock before consumers.** `node mock/server.mjs`, built-ins only, `PORT` default 3001, no installation, seeds from `mock/data/`, mutations in memory, reset on restart. Log method/path/status per request. Demo names: `exec`, `studentA`, `int-content`, `int-comms`; include another applicant for isolation tests. Tokens remain valid across restarts. Commit mock separately. Verify invalid publication, duplicate application returning existing ID, blocked and successful confirmation, assigned assessment, unpublished versus published result. Keep the seeded A01/A02 records usable on direct entry; plan a separate open application scenario with A so duplicate handling does not prevent testing a new submission.
4. **Integrate the client.** Coordinate moving the root PA2 React app into `client/` in a standalone commit. Use React, Vite, bundled Tailwind, native labeled forms, React Router; the constitution proposes BrowserRouter. Preserve existing executive hash entry points as compatibility links into the same three-step flow. A owns route definitions and sign-in; B supplies M01. Both `server.proxy` and `preview.proxy` forward `/api` to `http://localhost:3001`. Only relative API paths in React. Consume A's auth context via hook, clear on sign-out, never infer role from the URL. No business fixtures in components or fallback to PA2 browser-stored business data.
5. **Build vertical slices.** C1 + C4 can use reviewed campaign/position fixtures before A's forms are ready. C8 + C9 can use reviewed A01–A06; C10 + C11 can use a confirmed/completed interview test setup while retaining an unconfirmed default. Merge through the real shared mock, not isolated frontend arrays.

## Integration walkthrough

| Hand off | Acceptance check |
|---|---|
| B C1 → A C2/C5 | Apply while signed out; sign in as Applicant, return to intended position. A second position is independent; duplicate returns to the same application. |
| A C3/C7 → B C4/C8 | One campaign, stable position and application IDs. Screening changes A01 only; navigation does not create submissions. No scheduling for rejected A06. |
| B C8 → C9 | Use [shared fixtures](../checks/shared-fixtures.md): 2 Proposed + 2 Conflict + 1 Unassigned = 5. Resolve A02 at 09:20–09:40 with Quốc Bảo/C101; assign A04 at 10:00–10:20 with Quốc Bảo/C102. All five rows are now valid with the original settings. Confirm only after closure and review. |
| B C9 → A C6 / B C10 | Student A sees their two separate confirmed times. Each interviewer sees only assigned interviews and CVs. No screening notes in either projection. Before C9 direct routes explain why interviews are unavailable. |
| B C10/C11 → A C6 | Submit one assessment per completed interview. Publish PASS for A01 while A02's FAIL remains private. Student A sees only the A01 result and corresponding notification. Repeat publication must not duplicate the notice. |

## Verification and evidence (planned)

- **Data:** `MOCK_MODE=normal` (~150 ms); `slow` (~2 s, visible loading); `error` (500 common error envelope on every request except sign-in); `empty` (all arrays empty, including nested arrays; singular objects still returned). Every data screen shows success, loading, error with Retry and useful empty state/zero counts. Restart in normal mode, press Retry without reload or re-login. Inspect request logs for loops or per-keystroke fetches without debounce/cancel.
- **Routing and forms:** direct-open, reload, Back, sign-out/return-to, wrong role and not-found. Visible labels, local validation before send, adjacent associated messages for every invalid field including API 400s, preserve valid values, prevent double submit and update from the API response.
- **Built UI:** test every documented route offline at 360/768/1280 px against `client/dist/`; no document overflow, wide tables scroll internally, standalone targets ≥44 px at 360. One descriptive title and h1 per screen, landmarks, sequential headings, links for navigation, buttons for actions. Check rendered HTML with W3C, inspect console, keep list and drawer readable. No verification claims, invented conflicts, mixed-role identities or template footer.
- **CI:** B prepares push/PR formatter, lint, tests, contract replay and Vite build gates with A's review. Replay the official checker if available or use `curl -i`; compare statuses and response field names. Run `npm ci`, `npm run format:check`, `npm run lint`, tests, `npm run build` in `client/` and verify through `npx vite preview`. Record only observed results.
- **History and submission:** commit each contract before mock and consumers, checkpoint before each assistant task, keep meaningful per-step changes. Review `git diff -- docs/api mock` after each request. Update `AGENTS.md` and actual English PA3 prompts in `brief.md`: use only documented endpoints, stop on missing ones, no unapproved dependencies or contract/mock edits. Append honest Changed/Rejected/check entries under `## PA#3` in `AI-LOG.md`. `FRONTEND.md`: team, run, demo accounts, browser routes/roles/steps/endpoints/prerequisites, PO decisions, libraries, not done. Submit fresh `client/dist/`, mock/data and contract, and all nine evidence-linked rubric rows; zip the team folder with `.git`, without `node_modules`, using ascending IDs and the justified total.

## Module index

| Member B specification | Rubric / domain trace | Implementation |
|---|---|---|
| [M01 · api-transport](004-m01-api-transport/spec.md) | C1–C11 / F1–F11; S4 | [Plan](004-m01-api-transport/plan.md) · [Tasks](004-m01-api-transport/tasks.md) |
| [M06 · public-campaign](009-m06-public-campaign/spec.md) | C1 / F1; S4 | [Plan](009-m06-public-campaign/plan.md) · [Tasks](009-m06-public-campaign/tasks.md) |
| [M07 · interviewer-assignment](010-m07-interviewer-assignment/spec.md) | C4 / F4; R5, R7; S4 | [Plan](010-m07-interviewer-assignment/plan.md) · [Tasks](010-m07-interviewer-assignment/tasks.md) |
| [M08 · availability](011-m08-availability/spec.md) | C4, C8 / F4, F8; R5, R7 | [Plan](011-m08-availability/plan.md) · [Tasks](011-m08-availability/tasks.md) |
| [M09 · room-catalogue](012-m09-room-catalogue/spec.md) | C4 / F4; R5, R7 | [Plan](012-m09-room-catalogue/plan.md) · [Tasks](012-m09-room-catalogue/tasks.md) |
| [M16 · schedule-generator](019-m16-schedule-generator/spec.md) | C8 / F8; R5 | [Plan](019-m16-schedule-generator/plan.md) · [Tasks](019-m16-schedule-generator/tasks.md) |
| [M17 · conflict-validator](020-m17-conflict-validator/spec.md) | C8, C9 / F8, F9; R5–R7 | [Plan](020-m17-conflict-validator/plan.md) · [Tasks](020-m17-conflict-validator/tasks.md) |
| [M18 · schedule-editor](021-m18-schedule-editor/spec.md) | C8 / F8; R5–R7 | [Plan](021-m18-schedule-editor/plan.md) · [Tasks](021-m18-schedule-editor/tasks.md) |
| [M19 · schedule-confirmation](022-m19-schedule-confirmation/spec.md) | C9 / F9; R7; S4 | [Plan](022-m19-schedule-confirmation/plan.md) · [Tasks](022-m19-schedule-confirmation/tasks.md) |
| [M20 · assigned-interviews](023-m20-assigned-interviews/spec.md) | C10 / F10; S4 | [Plan](023-m20-assigned-interviews/plan.md) · [Tasks](023-m20-assigned-interviews/tasks.md) |
| [M21 · assessment](024-m21-assessment/spec.md) | C10 / F10; R8; S4 | [Plan](024-m21-assessment/plan.md) · [Tasks](024-m21-assessment/tasks.md) |
| [M22 · results](025-m22-results/spec.md) | C11 / F11; R8; S4 | [Plan](025-m22-results/plan.md) · [Tasks](025-m22-results/tasks.md) |
| [M23 · notifications](026-m23-notifications/spec.md) | C11 / F11; R8; S4 | [Plan](026-m23-notifications/plan.md) · [Tasks](026-m23-notifications/tasks.md) |
