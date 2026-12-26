# ClubFlow PA3 frontend

## Team

- Huynh Thanh Phuc — 24127105
- Nguyen Diep Than — 24127120

## Run locally

1. From the repository root, run `node mock/server.mjs`.
2. In another terminal, run `npm ci` and `npm run build` from `client/`, then `npm run preview`.
3. Open the URL printed by Vite and add `/#/public`. The built app loads styles and scripts locally and forwards relative `/api` requests to the mock. For development use `npm run dev` in `client/`.

The [mock README](mock/README.md) documents modes. Restarting the mock resets data; the demo session remains valid. The replay clock is 8 November 2026, after the seeded application and interview periods.

## Demo accounts

| Example name | Role | Email | Password |
|---|---|---|---|
| `exec` | Executive | `exec@clubflow.test` | `exec-demo` |
| `studentA` | Applicant, owner of A01/A02 | `studenta@clubflow.test` | `studenta-demo` |
| `studentb` | Applicant, separate account | `studentb@clubflow.test` | `studentb-demo` |
| `int-content` | Interviewer, Content | `int-content@clubflow.test` | `int-content-demo` |
| `int-comms` | Interviewer, Communications | `int-comms@clubflow.test` | `int-comms-demo` |
| `int-flex` | Interviewer, multiple positions | `int-flex@clubflow.test` | `int-flex-demo` |

## Routes and ownership

The paths in the last column are relative to `/api`. Executive pages also read the published campaign to resolve its ID.

| Route | Step and role | Endpoints and behavior |
|---|---|---|
| `/#/public` | C1 · Anyone | `GET /campaigns/published`. Select a position for the sign-in handoff. |
| `/#/signin` | C2 · Anyone | `POST /auth/login`. Return to an allowed route or the role's default page. |
| `/#/pa3/campaign` | C3 · Executive | `POST /campaigns`, `GET/PUT /campaigns/:id`, `POST /campaigns/:id/publish`, `POST /campaigns/:id/demo/close-applications`. Save draft departments and positions, preview the campaign, publish and close submissions. |
| `/#/pa3/setup` | C4 · Executive | `GET/PUT /campaigns/:id/interview-setup`. Configure slots, room selection, positions and interviewer availability. |
| `/#/apply?campaignId=…&positionId=…` | C5 · Applicant | `GET /campaigns/published`, `GET /campaigns/:id/slots`, `POST /campaigns/:id/applications`. Requires an open campaign, configured availability and a sample PDF. |
| `/#/my-applications` or `/#/pa3/mine` | C6 · Applicant | `GET /applications/mine`. Shows owned submissions, confirmed interview times and published outcomes. |
| `/#/pa3/review` | C7 · Executive | Reads `/campaigns/:id/applications`, `/applications/:id` and `/applications/:id/cv`. Writes `/applications/:id/screening-note` and `/applications/:id/screening`. Review exports use `/campaigns/:id/applications.csv`. |
| `/#/pa3/schedule` | C8/C9 · Executive | `GET /campaigns/:id/interview-setup`; `GET /campaigns/:id/schedule`; `POST …/schedule/{generate,save,confirm}`; `PATCH /schedules/:id/assignments/:assignmentId`; `GET …/schedule.csv`. |
| `/#/pa3/interviews` | C10 · Interviewer | `GET /interviews/mine`. Before C9, explains why no assignments are visible. |
| `/#/pa3/interviews/I01` | C10 · Assigned interviewer | `GET /interviews/I01`, `GET /applications/A01/cv`, `POST /interviews/I01/assessment`. Requires C9; assessment requires the completed interview. |
| `/#/pa3/results` | C11 · Executive | `GET /campaigns/:id/results`, `PATCH /applications/:id/result`, `POST /campaigns/:id/results/publish`. Assessments are required before recording. |
| `/#/pa3/notifications` | C11 · Applicant | `GET /notifications`, `GET /applications/mine`. Before publication, the list explains that there are no notices. |
| `/#/pa3/result/A01` | C11 · Owning applicant | `GET /applications/A01/result`. Shows the published result or a pending message. |

The ordered compatibility routes `#/campaign`, `#/applications` and `#/schedule`
lead to the Executive campaign, review and scheduling pages through the shared
session. The public entry is `#/public`.

### Demo on a fresh mock

1. Sign in as Executive and create a campaign open from 2026-11-08 to 2026-11-09. Save a department with two positions, preview, then publish.
2. Use **Interview setup** to configure 2026-11-10, a 09:00–09:20 slot, room C101 and Ngọc Mai assigned to the first position.
3. Open the public campaign in an Applicant session. Submit two applications as Student A with the included fictional PDF and the selected slot.
4. Close applications as Executive. Shortlist the first application and reject the second. Generate, save and confirm the interview schedule. Check My Applications for the confirmed time.
5. Close the demo interview session from the confirmed schedule. Sign in as `int-content`, open the assigned interview and submit an assessment.
6. Save and publish the assessed application's result as Executive. Student A can open the notice and the published outcome. The sibling application stays rejected.

The [integrated browser walkthrough](scripts/check-pa3-a-campaign.mjs) uses
this sequence. The [Member B evidence](checks/pa3-member-b.md) records the
separate A02/A04 repair, seeded A01/A02 assessments and individual publication.

## Product owner decisions

- The [approved C1 Superdesign draft](https://p.superdesign.dev/draft/9e56b581-8df6-4364-ae12-e2b4ac1244ee) set the public campaign layout. C4, C10 and C11 used local Superdesign mockups; the attempted C4 import returned HTTP 502.
- The owner approved the [Member B contract baseline](https://github.com/fazeisfaze/ClubFlow/pull/4) and asked Member A to adapt to it after delivery. Development stayed local until the owner requested a pull request for the current branch.
- The requester authorized joint-flow implementation and a staging-targeted PR from a new branch without waiting for Member B review. [Decision record](docs/decisions/PA3-A-integration-decisions.md)
- No course product-owner decision post is cited for the remaining acceptance details; those follow the project brief and the documented contract.

## Libraries

- React 19 and Vite render and build the app. Tailwind CSS is compiled locally.
- React Router HashRouter supports direct hash routes, reload and Back. A shared React context holds the demo session. Forms use native controls and labels.
- Playwright checks the built browser flow, and Nu validates rendered HTML. Vitest, React Testing Library and jsdom exercise component behavior. Node's test runner covers the transport, mock and scheduling rules.

## Not done

- The mock uses demo credentials and in-memory state. It validates the upload indicators and serves a fictional PDF. Production authentication, university-account verification, durable persistence and CV storage are outside this submission.
- The report identifies the historical evidence gaps and the verification run on this candidate. [Self-assessment](SELF_ASSESSMENT_REPORT.md)

## Post-course Applicant registration

Visitors can open `#/register` from sign-in when the backend enables email or Google signup. Follow Apply first to preserve the campaign and position through signup. Google starts at the same-origin `/api/auth/google/start` and returns through the Go callback before the UI receives its ClubFlow session. The PA3 mock leaves signup disabled. [Backend configuration](BACKEND.md#post-course-applicant-registration) · [Acceptance scenarios](specs/030-applicant-registration/quickstart.md).
