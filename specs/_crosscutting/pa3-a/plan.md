# PA3 Member A integration implementation plan

**Date** 2026-11-30 · **Status** P6 review draft\
**Owner** Member A · **Reviewer** Member B

## Summary

Integrate C1–C11 in the built app using the reviewed B behavior, Member A API operations and one shared mock. Keep `recruitment-2026` and B deep links reproducible. A second campaign created through the normal UI exercises the full walkthrough within one mock process, with its own application, setup, schedule and result IDs. [Requirements](../../PA3-member-A.md) · [P4 research](research.md) · [Data model](data-model.md) · [Integration scenarios](integration-contracts.md)

## Technical Context and constitution check

React, Vite and locally compiled Tailwind run in the browser. Node 24 supplies the mock, tests and scripts. The mock owns all business state in memory; a new process resets state. The browser keeps the tab session and view state. Planned dependencies are React Router for HashRouter and Vitest, React Testing Library and jsdom for constitution-required component tests, subject to named dependency and lockfile review. Planned root `test:client` invokes `vitest run`; production browser checks remain required. Use semantic native forms. PA4 uses the same agreed HTTP transfers where applicable. PA3 demo milestones remain mock-specific and this plan adds no production storage or PA4 infrastructure.

The requester approved the P5 draft on 2026-11-30. The named peer approval and contract-only staging commit are pending. These are implementation gates. Write and run requirement-derived RED tests before implementation; preserve the existing B assertions and characterization evidence. Keep shared source, lockfile and replay runner edits assigned to one writer with independent review. Start provider work from the reviewed contract revision. [Approval record](../../../docs/decisions/PA3-A-integration-decisions.md) · [API and replay](../../../docs/api/README.md)

## Architecture and dependency order

```mermaid
flowchart LR
  links["Static preview and hash links"] --> router["One React Router HashRouter"]
  router --> guards["Route guards and role views"]
  session["One AuthProvider per tab"] --> guards
  guards --> transport["M01 request and cancellation"]
  transport --> proxy["Relative /api · Vite proxy"]
  proxy --> mock["Node mock · shared clock and scoped records"]
  mock --> a["A campaign, application, screening and review CSV"]
  mock --> b["B public, setup, schedule, assessment, results and notices"]
```

```mermaid
flowchart LR
  harness["Reviewed harness and 22 B assertions"] --> contract["Reviewed P5 contract in staging"]
  contract --> red["Behavioral RED"]
  red --> state["Shared mock state and A operations"]
  contract --> shell["M00 and M02 shell/session"]
  shell --> campaign["M03–M05 campaign and options"]
  state --> campaign
  campaign --> setup["B C1/C4"]
  setup --> apply["M10/M11 submit and CV"]
  apply --> review["M13–M15 and M24 review"]
  review --> schedule["B C8/C9 revision and confirmation"]
  schedule --> assess["B C10/C11 assessment and results"]
  apply --> owned["M12 owned reads"]
  schedule --> owned
  assess --> owned
```

M00 and M02 ship together because navigation and identity share the app boundary. Preserve B rendering and replace the orchestration in `App.jsx` and `Workspace.jsx` incrementally. The proposed A views and test paths are specified in each module plan. Existing B pages, `mock/server.mjs`, `mock/schedule.mjs`, `client/src/features/pa3/shared.jsx` and M01 are the starting points.

## Route migration and permissions

| Hash route | Role | Data and prerequisites |
| --- | --- | --- |
| `#/` and `#/public` | Anyone | Landing route resolves to public campaign. B published API supplies the discoverable campaign. Keep closed or empty messaging. |
| `#/signin?returnTo=…` | Anyone | Existing login. Restore a known route only when permitted for the signed-in role. Role homes are Executive campaign, Applicant My Applications and Interviewer assigned interviews. |
| `#/campaign?campaignId=…` | Executive | Integrated editor and preview. Without an ID enter the active Executive campaign and offer draft creation; startup resolves the seeded published campaign. Read a draft directly by its own ID on reload. |
| `#/applications?campaignId=…` | Executive | Integrated review, detail and CSV. Preserve query state when closing the drawer. Without an ID use the current public campaign. |
| `#/schedule?campaignId=…` and `#/pa3/schedule?campaignId=…` | Executive | The former is a compatibility alias into the B schedule view. Expose no duplicate business state. Before generation show an actionable prerequisite. |
| `#/pa3/setup?campaignId=…` | Executive | Existing B setup. A new campaign with no setup displays an unconfigured form from the null projection and catalogues. |
| `#/pa3/results?campaignId=…` | Executive | Existing B result list. Needs a confirmed schedule. Preserve A01/A02 independence. |
| `#/apply?campaignId=…&positionId=…` | Applicant | One position in the discoverable campaign and its actual club slots. If the current public projection no longer matches the link's campaign or position, explain that the opening is unavailable and offer links to the public page and My Applications. The submit handler checks whether applications are open. |
| `#/my-applications?applicationId=…` | Applicant | Proposed owned dashboard. Optional ID focuses an owned row. Confirmation and published outcome come from shared API. |
| `#/pa3/notifications`, `#/pa3/result/A01` | Applicant | Existing B owner-scoped routes. A valid unpublished result displays the response's pending state. Another owner's ID reveals no result. |
| `#/pa3/interviews`, `#/pa3/interviews/I01` | Interviewer | B assigned lists and detail. Unconfirmed or unrelated interviews are hidden. Show useful empty or unavailable state. |
| Other hash | Any | Explicit not-found screen with a public or role-home link. |

Executive aliases remain in campaign → review → schedule order. Campaign-specific navigation passes the selected campaign ID explicitly through setup, submission, review and scheduling. The known B paths remain shareable. An authenticated user who follows an unrelated role route sees access denial. Apply handoff preserves both IDs and only accepts the known internal target.

## View, form and data strategy

- Keep fetched data at the route/resource boundary with M01 and the shared hooks. Key each view by session identity, role, campaign/resource ID and normalized query. Debounce search and cancel superseded reads. Ignore late completions from old identities or requests. Logout and a protected 401 cancel active requests and clear private view state. No additional query dependency is planned.
- Use authoritative mutation results for the affected row, draft revision or outcome. Re-read dependent counts/assignments when needed and preserve the current route and form context. Do not trigger a page reload or a write from route navigation.
- A 400 maps field paths, including dynamic paths such as `departments[0].positions[0].quota`, to the submitted inputs and an associated error. Prevent duplicate submissions, preserve values, and keep unsaved file selections where the browser allows. A 413 attaches the body-limit message to the upload. A 401 sends the user to sign-in with a validated return path. 403 explains denial, 404 explains missing or hidden resources, and 409 distinguishes duplicate, closed, stale, locked and blocked actions from API details. A stale schedule response requires review before re-confirmation. A 500 offers Retry within the same valid login.
- Keep the review list and detail side by side where both fit. At narrow widths render the expanded detail in the flow so both remain reachable and readable. Keep filtered count and status totals labeled. Maintain visible focus, keyboard access and focus return to the triggering list control.

## Default walkthrough and regression fixtures

| Stage | User action and handoff |
| --- | --- |
| Start | Start a fresh normal mock. Check `#/public`, seeded setup, schedule S01 and documented direct routes. The seeded campaign is closed and reviewed. Preserve it for regression. |
| C2/C3 | Sign in as Executive. Create and preview a new draft, refuse invalid publication, correct and publish. Use the mock's starting date 2026-11-08 with close 2026-11-09 and interview on a later date. Keep the same new campaign ID through the rest of this walkthrough. |
| C1/C4 | Revisit the public view for the new campaign. Configure club slots, qualifications and rooms for its two positions via setup. The public Apply links carry the correct IDs. |
| C2/C5/C6 | From Apply sign in as Student A. Submit to two positions using fictional PDFs, then repeat one position and open its existing record. Inspect two distinct rows in My Applications. |
| C7/C8/C9 | Executive closes applications using the documented demo action. A new Student B application is refused with typed values preserved. Review both existing applications independently, inspect CV and note, export the filtered review, generate and repair schedule if needed. Confirm after closure, full review and valid assignments. Check that campaign, setup, screening and schedule writes are locked. Preserve seeded B conflict and unassigned coverage in a separate run. |
| C6/C10 | Student A sees each own confirmed time/room. Executive completes the interview demo session and the assigned Interviewers can open only their interviews/CVs and submit their own assessments once. |
| C11 | Save separate results, publish one and verify the matching row and notice in Student A's view. The other outcome stays private. Repeat publish safely and verify Student B sees no Student A data. |

Use [the 44-step contract replay](../../../checks/pa3-contract-review.md) on a separate fresh normal start. Its new campaign remains unconfirmed, so it cannot pollute B's existing global interview and notice assertions. The original B replay checks S01 revision changes, confirmed lock, A01/A02 ownership, expectedDecision and repeated publication. Browser and contract examples have distinct state histories.

## Verification matrix

| Scope | Accounts and routes | Modes and widths |
| --- | --- | --- |
| Public and unauthenticated navigation | Signed-out visitor on public, sign-in and every protected route. Check return, direct open, Back, reload and unknown hash. | Run normal at 360, 768 and 1280 px. Public data also in slow/error/empty at each width. |
| Executive | `exec` on campaign, applications, setup, both schedule aliases and results. Exercise create/preview/publish, detail/notes, filtered export, stale and locked writes. | Normal, slow, error and empty for every data view at 360, 768 and 1280 px. Test write cases in normal plus visible form error handling. |
| Applicant | `studenta` and `studentb` on Apply, My Applications, notifications and result detail. Check duplicate/closed and unpublished/foreign result. | All four modes at all three widths for reachable data views. Use a valid token and applicable fixture prerequisites. |
| Interviewer | `int-content`, `int-comms` and `int-flex` on interview list and detail they are assigned. Use an unrelated detail/CV as negative control. | All four modes at all three widths for data views. Test owned/unowned and pre/post-confirmation separately in normal. |
| Cross-role, conflict and semantics | Each protected route as a disallowed role, correct role but unavailable resources, API ownership probes, auth restore/logout and stale response discard. All documented main routes egress only to local origin. | Role/data logic in normal, including 360 px and reload. Verify one h1/title, labels, target size, overflow, semantics and zero rendered-HTML errors on all normal primary widths. |
| Recovery and safeguards | Restart error mock on the same port into normal, Retry through the existing session. Run the full HTTP ledger after runner and provider are implemented. | Keep separate scope and data reset notes for each run. Re-run existing B smoke with normal/generate/slow/empty/error. |

Use root `npm test`, lint, formatter, build, browser scripts and CI as documented in [Quickstart](quickstart.md). Evidence targets for later work are `checks/pa3-a-verification.md`, `checks/pa3-integrated-verification.md`, `screenshots/pa3/`, module tasks and `AI-LOG.md`. Log current contract-runner limitations separately from verified B behavior.

## Corrected P8 boundaries

M03 first delivers draft save/preview and invalid-publication feedback. Its provider positive case creates valid nested rows through the documented API. Full UI publication belongs to T007 after M04/M05 editors. M00 first verifies routes, Back and 404; unavailable A views show prerequisites during migration. T010 verifies final aliases and no PA2 business-data fallback. T004 checks create/read/default setup isolation; T009 checks nonempty schedule isolation after submission and screening prerequisites. T007 owns Setup.jsx null first-save and Schedule.jsx pre-generation 404 adapters.

Applicable dates come from documented role-safe reads: C1/C3 opening/closure; C7 opening/closure through Executive campaign read; C8/C9 configured interview date. Do not invent public interview-date fields. All reads use the selected campaign. At 360/768/1280 record root clientWidth equal to viewport and scrollWidth <= clientWidth; inspect for hidden clipping.

Restart Retry success uses seed-stable IDs and the same session token. Separately verify vanished temporary IDs show actionable absence and clear private data. Recreate confirmed fixtures for detail tests.

A01/A02 grading equivalence and official checker syntax remain external verification gates. Preserve original IDs and assertions; do not rename new records or claim rubric acceptance without evidence.

## Explicit campaign route selection

Campaign-scoped routes without campaignId resolve the current discoverable campaign (the seed at startup, the new campaign after publication). Explicit campaignId always preserves its own scope; historical B links use `?campaignId=recruitment-2026`. If discovery is empty, show prerequisites rather than a silent seed fallback. This rule replaces any earlier implicit seeded fallback wording. Resource-ID routes continue to resolve their actual owning campaign. T007 verifies both scopes after publication.
