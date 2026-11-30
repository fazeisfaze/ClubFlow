# ClubFlow PA3 integrated verification

Run on 2026-11-30 from `feat/pa3-integrated`, created from the Member A
checkpoint `74e333e`. The requester authorized implementation and a PR without
waiting for Member B review. The verified implementation, test configuration
and production artifacts are at `5cf61be`. The branch uses the committed API
contract.

| Check | Local result |
| --- | --- |
| Root Node checks with `PA3_FULL_REPLAY=1` | 42 passed. The full lane executed 44 contract examples. The preserved lane independently executed the original 22 examples. |
| `npm run test:client` | Five Vitest and React Testing Library cases passed. Covered Apply return with Bearer, role denial and logout, invalid CV and statement bounds, API field error retention, duplicate handoff, retry and zero counts, and separate owned outcomes. |
| `npm run lint`, `npm run format:check` | Passed. |
| Client clean install and production builds | `npm ci` in `client/` and both build entry points passed. The build emitted React Router's module directive warnings and produced the same output through both entry points. |
| `npm run test:browser` | Nine alias and viewport captures passed Nu. Checked direct opens, reload, Back, role guard, theme persistence and obsolete PA2 local storage. |
| `scripts/check-public-campaign.mjs` | Passed 360, 768 and 1280 px, Apply link, public-only view, loading, Retry and empty cases. |
| `scripts/check-pa3-a-campaign.mjs` | Passed the fresh new-campaign walkthrough and W3C Nu checks for 33 integrated renders. Compared root width at every capture, checked one h1 and measured standalone 44 px tap targets at 360 px. |
| `scripts/check-pa3.mjs` | Passed normal, slow, error and empty runs. Same-session Retry restored review data after a mock restart. The separate generation scenario rejected an inverted time window, preserved the value and generated a corrected draft. |
| Additional Nu run | Zero errors across 21 captured public and seeded Member B pages. |

## Walkthrough evidence

- C1–C4. Created a draft, reloaded it, previewed, exercised an indexed
  publication error, added a department and two positions, published, and
  selected a slot, room and qualified interviewer for the new campaign.
- C5–C7. Student A applied to both positions. The invalid file attempt kept
  the name and selected slot. Duplicate submission opened the original ID.
  Student B tried to submit a form already open when applications closed and
  kept the name, slot and sample attachment after the refusal. The Executive
  filtered by student ID, rejected Designer, shortlisted Editor, wrote a
  private note and exported filtered CSV.
- C8–C9. The new campaign scheduled only the shortlisted application and
  saved and confirmed it. A before/after comparison showed the seeded S01
  DTO was identical. The seeded Member B browser run separately exercised
  blockers, assignment repair and stale-revision confirmation.
- C10–C11. The assigned interviewer downloaded the sample CV and assessed
  the completed session. The Executive published one result. The owner saw
  the confirmed times and the single notice. The sibling record remained
  separate. CV and result reads for the unrelated Applicant each returned
  404.

Screenshots for the integrated flow are in [screenshots/pa3/integrated](../screenshots/pa3/integrated/).
The browser scripts write fresh HTML and PNG evidence to
`.cache/pa3-integrated/` and `.cache/browser-check/`.

## Reproduce

Run the root and client `npm ci` before the first check. Install the Playwright
Chromium browser and provide Java for Nu. For local verification on Windows,
the runs used the installed Chrome through `BROWSER_EXECUTABLE`.

Run root `npm run build`, `npm run lint`, `npm run format:check` and
`npm run test:client`. Set `PA3_FULL_REPLAY=1` before `npm test`.
Run `npm run test:browser`, then the three named browser scripts above.
Set `MOCK_MODE` to each mode for `check-pa3.mjs`; use `PA3_CHECK=generate`
with normal mode for the separate generation scenario.

## Review and grading limits

The local run uses the course's nine-criterion rubric to guide verification.
The lecturer runs the grading checks independently. The
[self-assessment](../SELF_ASSESSMENT_REPORT.md) accounts for historical prompt
and checkpoint gaps. The GitHub CI workflow is configured to run these gates
for the staging PR.

## Member B scheduling review follow-up

The checks reproduced the incompatible draft deadline and the cross-campaign
confirmation returning 200. After adding the deadline guard, the combined
campaign check reached the same-ID slot edit and reproduced its 200 instead
of 409. The provider changes now pass all three regressions.

The refusal cases preserve existing setup. A second campaign prepared before
the first confirmation is blocked at confirmation, skips the occupied
interval when regenerated, and reports explicit applicant, interviewer and
room collisions when edited back. The first campaign remains intact after
it is superseded, and the adjacent interval remains available.

The root suite with live replay passed 43/43, including 44 current contract
examples and the original 22 Member B examples. Five component tests passed.
Lint, format and build passed. The integrated browser flow passed with zero Nu
errors across 33 rendered pages. The rebuilt frontend emitted the same
production asset hashes.
