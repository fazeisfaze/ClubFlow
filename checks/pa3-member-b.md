# PA3 Member B verification

The browser checks use Chromium, the Vite production preview serving `client/dist/`, and the actual Node mock. The PA3 browser scripts block requests to other origins. Previous PA2 verification records are separate.

| Spec | Evidence |
|---|---|
| M01 — transport | `tests/api-transport.test.mjs`: relative URLs, Bearer auth, JSON, multipart, errors, downloads and retry. |
| M06 — public campaign | `scripts/check-public-campaign.mjs`: public projection, position in Apply destination, loading, empty and Retry. The submission screen is a pending handoff. |
| M07 — interviewer assignment | `PA3_CHECK=generate node scripts/check-pa3.mjs`: a changed position mapping persists through reload. |
| M08 — availability | Normal browser run saves the fixture's configured date, duration and slots. The generation run checks that changed setup makes the draft stale. |
| M09 — room selection | Generation run removes C102, reloads the setup, and checks the new draft does not use C102. Empty mode shows the room catalogue empty state. |
| M16 — generation | Generation run verifies rejection of an inverted window with the input preserved, then exactly five shortlisted rows and no A06. |
| M17 — conflict validation | Normal run shows the A01/A02 applicant overlap. HTTP replay checks the initial A01/A02/A04 blockers; root domain tests cover resource conflicts. |
| M18 — draft editing | Normal run repairs A02/A04, saves the returned draft and downloads its CSV after confirmation. |
| M19 — confirmation | Normal and HTTP runs block the invalid draft, confirm the repair and hide schedule edit controls on reload; the mock test rejects further draft saves. A's campaign/screening lock and Applicant schedule integration remain pending. |
| M20 — assigned interviews | Normal run opens only assigned interviews and downloads A01's PDF. Another interviewer gets the not-found view for A01. |
| M21 — assessment | Normal run submits A01 and A02 independently. HTTP tests reject repeat and wrong-interviewer submissions. |
| M22 — results | Normal run records separate decisions, publishes A01, and verifies A02 is still unpublished. Applicant interview times on A's dashboard remain pending. |
| M23 — notifications | Normal run follows the A01 notice and verifies Student B cannot access it. HTTP tests verify repeat publication does not duplicate notices. |

## Reproduce

From the repository root: `npm test`, `npm run lint`, `npm run format:check`, `npm run build`. Use a Playwright browser installed for this project or set `BROWSER_EXECUTABLE` to the installed Chromium executable. Run `node scripts/check-public-campaign.mjs`, `node scripts/check-pa3.mjs` and `PA3_CHECK=generate node scripts/check-pa3.mjs`, then run `scripts/check-pa3.mjs` with `MOCK_MODE=slow`, `MOCK_MODE=empty` and `MOCK_MODE=error`. Error mode restarts the mock in normal mode before Retry and does not reload or sign in again.

Screenshots for the six primary PA3 views and the blocked draft are under [`screenshots/pa3/`](../screenshots/pa3/); each was checked at 360, 768 and 1280 px. The browser scripts also save rendered HTML under `.cache/browser-check/`. Nu HTML Checker found no errors in these captures. The detail screens are exercised in the normal workflow; the screenshot matrix covers the primary views.

Three independent visual passes identified hard-to-find conflict actions, bilingual rejection copy, outdated read-only guidance and narrow conflict text. The browser now checks the 360 px shortcut and focus, Vietnamese blockers, no more than two lines for the seeded overlap message, editor focus and retained confirmed times. Local review notes are in `.100x/loops/`.

The signed `100x shots` run covered 15 viewports, from 280 px to 3440 px, with three schedule states per viewport. It reported zero broken or weak items across 3,780 inspected elements. See `.100x/shots/final/matrix.md`. This supplemental matrix covers sign-in and the seeded conflict workflow; the broader six-screen evidence is the Playwright matrix above.

The property ledger has 26 passing sampled checks, with seeded-failure output in `verify/red/`. The coverage check separately identifies byte-identical PA2 relocations and browser verification scripts; those files are not claimed as new runtime properties.
