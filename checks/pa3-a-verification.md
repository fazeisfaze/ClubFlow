# PA3 Member A implementation verification

| Task | Evidence | Status |
| --- | --- | --- |
| T002/T003 | Local `b028a45`, 37 tests passed previously, including exact 22 B replays and 44 structural pairs | Local verification complete. Staging review remains pending. |
| T001 | Remote staging observed at `5e9ae28beb4f9e92a469b72552cc3a118d0c2e93`. Room/date rule prepared in `docs/api/04-interview-setup.md`. | Blocked on named peer review and green contract-only staging commit. |
| T004 onward | Start from the reviewed staging contract. Record behavioral RED and GREEN separately. | Pending |

## First implementation slice

The requester authorized implementation on a staging-derived feature branch before merge review. RED `fef5fd2` observed 404 instead of 201 for draft creation. GREEN verifies two distinct draft IDs, read by ID, nullable setup per draft and unchanged seeded setup. `npm test` passed 38/38 and `npm run build` passed. Publication, first setup writes, scheduling integration and A views remain pending.

## Executive draft update

RED `7cb159c` returned 404 for the documented PUT endpoint. GREEN preserves saved department and position IDs, rejects repeated position IDs with an indexed 400, and preserves the saved draft after refusal. Full `npm test` passed 39/39. No additional UI evidence or rubric points are claimed.

## Executive publication

RED 6165247 returned 404 instead of the expected indexed 400. GREEN validates saved rows, keeps discovery unchanged on refusal, selects the newly published campaign, preserves seeded reads by ID, and rejects repeat or overlapping publication. npm test passed 40/40 including the 22 B examples. Close milestone and React acceptance remain pending.

## Close applications

RED 100f91c returned 404 for the close milestone. GREEN verifies Executive-only access, refusal for another draft, idempotent date advancement and unchanged published dates. npm test passed 40/40 including the 22 B examples. C3 React acceptance and integrated C1–C11 remain pending.

## Scoped interview setup and slots

Local RED 99a9da7 returned 404 for the new campaign setup write. GREEN validates position IDs against the requested campaign, persists setup by campaign ID, exposes only slot timing to Applicants and retains seed setup. npm test passed 40/40. Integrated browser flow remains pending. No push performed.

## Multipart submission

RED f9ec03e observed 404 rather than 201. GREEN HTTP test covers valid submission, duplicate details and closed refusal for a different applicant. npm test passed 40/40 including 22 B contract examples. New attachment lookup, owned reads, screening and scheduling handoff remain pending.

## Owned application projection and campaign editor

RED 45cc19b observed 404 from the owned application read. GREEN confirms the new record appears for its owner, the owner gets sample PDF bytes, and Student B receives 404 for that CV. npm test passed 40/40. The Executive editor at #/pa3/campaign passed its 360 px production-preview smoke and targeted lint. Root lint reported generated cache errors during the frontend check. Full integration, final dist and review remain pending.

## Live contract replay and review provider

The standalone replay checkpoint `ed19bba` reached example 19 and received
404 for Executive review. `9fa2928` implemented the review provider and
seeded completion milestone, then passed all 44 live examples and the
separate 22-example Member B lane. The additional review check passed for
filtered totals, private notes, role denial and revision changes.

With `PA3_FULL_REPLAY=1`, root `npm test` passed 42/42. Lint, format check
and the build passed. Preview checks used the installed Chrome executable via
`BROWSER_EXECUTABLE`. Public C1 passed at 360, 768 and 1280 px, Executive C3
passed its guarded campaign flow and responsive checks at those widths, and the current Member B scenario passed
in normal, slow, error and empty modes. The root browser check validated
rendered HTML for its nine PA2 route and width combinations. Nu reported
zero errors across 24 available PA3 route and width captures. The integrated
PA3 matrix and the new-campaign schedule walkthrough remain open.
See the [execution checkpoint](pa3-a-execution-state.md) for release gates.
