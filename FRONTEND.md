# ClubFlow PA3 frontend — Member B

## Team

- Huynh Thanh Phuc — 24121705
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
| `/#/signin` | C2 seam · Anyone | `POST /auth/login`. Return to an allowed route or the role's default page. |
| `/#/pa3/campaign` | C3 · Executive | `POST /campaigns`, `GET/PUT /campaigns/:id`, `POST /campaigns/:id/publish`, `POST /campaigns/:id/demo/close-applications`. Save draft departments and positions, preview the campaign, publish and close submissions. |
| `/#/apply?campaignId=…&positionId=…` | C5 seam · Applicant | No endpoint yet. Preserves the selected position for Member A. |
| `/#/pa3/setup` | C4 · Executive | `GET/PUT /campaigns/:id/interview-setup`. Configure slots, room selection, positions and interviewer availability. |
| `/#/pa3/schedule` | C8/C9 · Executive | `GET /campaigns/:id/interview-setup`; `GET /campaigns/:id/schedule`; `POST …/schedule/{generate,save,confirm}`; `PATCH /schedules/:id/assignments/:assignmentId`; `GET …/schedule.csv`. |
| `/#/pa3/interviews` | C10 · Interviewer | `GET /interviews/mine`. Before C9, explains why no assignments are visible. |
| `/#/pa3/interviews/I01` | C10 · Assigned interviewer | `GET /interviews/I01`, `GET /applications/A01/cv`, `POST /interviews/I01/assessment`. Requires C9; assessment requires the completed interview. |
| `/#/pa3/results` | C11 · Executive | `GET /campaigns/:id/results`, `PATCH /applications/:id/result`, `POST /campaigns/:id/results/publish`. Assessments are required before recording. |
| `/#/pa3/notifications` | C11 · Applicant | `GET /notifications`, `GET /campaigns/published`. Before publication, the list explains that there are no notices. |
| `/#/pa3/result/A01` | C11 · Owning applicant | `GET /applications/A01/result`. Shows the published result or a pending message. |

The three original PA2 hash routes remain available as legacy prototype screens. They use PA2 state and are separate from the PA3 mock-backed workflow.

## Product owner decisions

- The [approved C1 Superdesign draft](https://p.superdesign.dev/draft/9e56b581-8df6-4364-ae12-e2b4ac1244ee) set the public campaign layout. C4, C10 and C11 used local Superdesign mockups; the attempted C4 import returned HTTP 502.
- The owner approved the [Member B contract baseline](https://github.com/fazeisfaze/ClubFlow/pull/4) and asked Member A to adapt to it after delivery. Development stayed local until the owner requested a pull request for the current branch.
- No course product-owner decision post is cited for the remaining acceptance details; those follow the project brief and the documented contract.

## Libraries

- React 19 and Vite render and build the app. Tailwind CSS is compiled locally.
- The current workspace uses native hash routing and native labelled forms; no additional router or form library is installed. The shared team router remains a handoff.
- Playwright checks the built browser flow; Node's test runner covers the transport, mock and scheduling rules.

## Review and demo

- [API contract](docs/api/README.md), [Specify delivery index](specs/PA3-member-B.md), [browser/HTTP evidence](checks/pa3-member-b.md).
- From a fresh mock, attempt to confirm the seeded draft. Move A02 to 09:20 with Quốc Bảo/C101 and assign A04 to 10:00 with Quốc Bảo/C102. Save and confirm. Sign in as the assigned interviewers and assess A01 and A02. As Executive, record PASS for A01 and FAIL for A02; publish only A01. Student A sees the A01 notice and result; A02 still says its result has not been published. Student B cannot access A01.
- If another Executive changes the displayed timetable or decision, the mock rejects the stale confirmation or publication. The screen shows the updated value for review before retrying.

## Not done

- Member A integration still needs shared React Router and auth context, C5 Apply and CV upload screens, C6 My Applications and interview projections, C7 Executive review and CSV controls, and end-to-end scheduling for newly created campaigns. The local mock already serves multipart submission, owned reads and Executive review under the documented API.
- The Apply destination preserves the campaign and position. Production authentication, persistence and CV upload are outside this local mock delivery.
- The second independent 100x review was stopped at the owner's request before a verdict. The first round's fixes and test evidence are recorded in [the verification report](checks/pa3-member-b.md).
