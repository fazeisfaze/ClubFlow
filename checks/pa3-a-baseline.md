# PA3 Member A baseline review

On 30 November 2026, local HEAD and live remote staging both resolved to `5e9ae28beb4f9e92a469b72552cc3a118d0c2e93`. Remote main was `56a6e0dd965386080cd53cd21ef3b8df5fba629c`. GitHub CLI confirmed success for that exact staging SHA. The checkout already contained local Spec Kit integration changes. [CI run](https://github.com/fazeisfaze/ClubFlow/actions/runs/46345686816)

## Routes and ownership

| Flow | Available at the baseline | Member A handoff and acceptance gap |
| --- | --- | --- |
| Shell and sign-in, M00/M02 | App.jsx reads the hash manually. Unknown top-level hashes fall back to the legacy campaign page. Workspace.jsx stores the session in sessionStorage and routes executive, interviewer and applicant users. | Adopt an agreed React Router configuration, shared auth state, safe return, wrong-role handling, direct links and explicit not-found behavior. Reuse M01 in client/src/lib/api/request.mjs. |
| C1 → C5 | PublicCampaign.jsx reads the published campaign at #/public. Apply carries campaignId and positionId through #/signin in returnTo. Workspace recognizes #/apply but displays a handoff. | Preserve both IDs through Applicant sign-in and consume them in M10. B owns the public projection. |
| C2/C3, M03–M05 | #/campaign edits the PA2 campaign, departments and positions in localStorage. The committed campaign contract provides the public read. | Executive draft, preview, publish, department and position/quota writes need a contract and provider. B setup must see the same positions. |
| C4, C8–C11 | #/pa3/setup, schedule and results serve Executive workflows. Interviews serve Interviewers. Notifications and result detail serve Applicants. Paths and prerequisites are listed in FRONTEND.md. | Reuse B setup/slots, generation, repair, confirm, assigned interviews, assessment, publication and notices. Preserve schedule revision and expectedDecision checks. |
| C5/C6, M10–M12 | Applicant slot reads, protected CV reads and published result reads exist. | Submission, duplicate/closed validation, CV attachment and My Applications are missing from the contract. Join confirmed time/room and published results per owned application. |
| C7, M13–M15/M24 | #/applications uses PA2 state. B already serves schedule CSV and role-scoped CV access. | Review list, counts, filters, drawer, private note, screening and application CSV need contract coverage. Only a shortlisted application may enter B scheduling. A01 and A02 must remain independent. |

The third legacy route, #/schedule, also uses PA2 state. The three compatibility routes remain in campaign → applications → schedule order. The current API inventory specifies methods, roles and resource files. Its header still describes a draft although the B provider and client are merged. Formal A review remains pending. [API inventory](../docs/api/README.md) · [B module index](../specs/PA3-member-B.md) · [route and account guide](../FRONTEND.md)

## Verification on this checkout

| Check | Result and scope |
| --- | --- |
| npm test | 36 passed, zero failed or skipped. Includes the Node mock contract replay and mode-restart tests. |
| npm run lint | Passed. |
| npm run format:check | Failed. Prettier flagged nine files across .github, .prettierrc.json, eslint.config.js, scripts/browser-check.mjs and package.json. Cause unconfirmed. |
| npm run build with temporary --outDir | Passed, 41 modules transformed. Temporary output preserved the submitted client/dist tree. |
| Browser, rendered HTML and sampled property checks | Existing B evidence reports 22 HTTP examples, 27 sampled checks and screenshots at 360/768/1280. Browser, HTML and property checks were not rerun for this Markdown audit. [B verification and limitations](pa3-member-b.md) |

## Rubric and integration risks

The local PA3 rubric requires a navigable C1–C11 flow. The closed, reviewed replay scenario supports confirmation but cannot demonstrate an ordinary open submission by itself. The final project brief also requires visible blockers and independent schedules for two applications from one applicant. Resolve the replay sequence before using it as integrated evidence.

Routing, API states and forms need integrated proof on A screens, including retained inputs and indexed field errors. Contract examples must cover the added writes. Responsive and semantic evidence currently covers B's documented scope. Brief, rules, AI log and Git history must distinguish historical work from future approvals. No integrated score is assigned.

B records applicant time visibility, locks on A mutations, specific invalid setup inputs and failed-save retention as pending or incompletely exercised. Its second independent review stopped before a verdict. Read/unread notification controls are outside its slice. These are coverage boundaries, not reproduced defects. [B verification](pa3-member-b.md)

Review sources include the sibling Final-Project-Document folder's PA3 rubric, final project brief and updated master plan, plus the [project requirements](../REQUIREMENT.md), [constitution](../.specify/memory/constitution.md) and [decision register](../docs/decisions/PA3-A-integration-decisions.md). Baseline acceptance is pending owner review.
