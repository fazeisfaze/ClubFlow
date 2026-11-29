# ClubFlow PA3 frontend — Member B

## Run locally

1. From the repository root, run `node mock/server.mjs`.
2. In another terminal, run `npm ci` and `npm run build` from `client/`, then `npm run preview`.
3. Open the URL printed by Vite and add `/#/public`. The built app loads styles and scripts locally and forwards relative `/api` requests to the mock. For development use `npm run dev` in `client/`.

The [mock README](mock/README.md) documents modes and sample credentials. Use `exec`, `int-content`, `int-comms`, `studenta` or `studentb` as the handle: `<handle>@clubflow.test` / `<handle>-demo`. Restarting the mock resets data; the demo session remains valid. The replay clock is 8 November 2026, after the seeded application and interview periods.

## Routes and ownership

| Route | Role | Behavior |
|---|---|---|
| `/#/public` | Anyone | Read the published campaign and carry the selected position into sign-in. |
| `/#/signin` | Anyone | Sign in against demo auth, then return to an allowed route or open the role's default page. |
| `/#/pa3/setup` | Executive | Set interview date and duration, choose club slots and selected rooms, and associate interviewer positions and availability. |
| `/#/pa3/schedule` | Executive | Generate or edit a draft, inspect conflicts, save, confirm and export a CSV. |
| `/#/pa3/interviews[/I01]` | Interviewer | View the caller's confirmed assignments, download the assigned sample CV and submit feedback once the interview is complete. |
| `/#/pa3/results` | Executive | Record a decision for one assessed application and publish it separately. |
| `/#/pa3/notifications` | Applicant | View the caller's notices and open the corresponding result. |
| `/#/pa3/result/A01` | Owning applicant | Read the published result, or see that one has not been published. |

The three original PA2 hash routes remain available as legacy prototype screens. They use PA2 state and are separate from the PA3 mock-backed workflow. The PA3 sign-in is an integration seam until Member A wires the shared auth/router. The Apply destination preserves campaign and position but has no submission form yet. Applicant interview times on the application dashboard, campaign/screening writes and locks through those writes still depend on Member A's endpoints. No production auth, persistence or CV upload is provided.

## Review and demo

- [API contract](docs/api/README.md), [Specify delivery index](specs/PA3-member-B.md), [browser/HTTP evidence](checks/pa3-member-b.md).
- [Approved C1 Superdesign draft](https://p.superdesign.dev/draft/9e56b581-8df6-4364-ae12-e2b4ac1244ee). C4, C10 and C11 used local Superdesign mockups; the attempted C4 import returned HTTP 502 before the work was switched to local-only. No additional canvas approval is recorded.
- From a fresh mock, attempt to confirm the seeded draft. Move A02 to 09:20 with Quốc Bảo/C101 and assign A04 to 10:00 with Quốc Bảo/C102. Save and confirm. Sign in as the assigned interviewers and assess A01 and A02. As Executive, record PASS for A01 and FAIL for A02; publish only A01. Student A sees the A01 notice and result; A02 still says its result has not been published. Student B cannot access A01.
