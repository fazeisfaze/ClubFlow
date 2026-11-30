# PA3 A/B shared execution tasks

**Status** P7 draft for review · **Owner** A · **Reviewer** B\
**Inputs** [Integration plan](plan.md) · [Quickstart](quickstart.md) · [Requirements and module index](../../PA3-member-A.md) · [API replay ledger](../../../checks/pa3-contract-review.md)

## Format and gates

Each task records an owner, reviewer, prerequisite, actual result and commit. P6 approval covers planning. P8 audit and the approved contract commit in staging are required before implementation starts. Evidence paths that do not exist yet are proposed for their named verification task.

| Stage | Dependency |
| --- | --- |
| Contract and architecture | T002 → T003 → T001 → separate provider RED T004 → GREEN T005. M00/M02 can develop after baseline characterization. Their B route gate is T006. |
| Campaign and application | T005 + T006 → M03/M04/M05 → T007. Run distinct M10 and M11 HTTP RED cases, then one shared provider GREEN. T008 verifies that gate. |
| Review, dashboard and Apply UI | T008 → M13/M14/M15/M24 and owned projections. M12 UI precedes Apply's successful/duplicate landing. M10 and M11 UI assertions share one form GREEN after separate REDs. T009 checks review and owned projections; T010 closes the Apply handoff. |
| Full flow and release | T010 → T011 build and contract replay → T012 C1–C11 → T013 mode, width and accessibility → T014 evidence and submission docs → T015 independent review. |

The module task files have the exact dependency IDs. Red–Green–Refactor applies to new behavior. Each passing characterization stays recorded as baseline evidence. Only one writer at a time touches shared mock state and handlers, router/auth/workspace, campaign editor, review list/drawer, the shared browser and HTTP test files, dependency locks and evidence ledgers. No task is marked `[P]`. B may review a held slice while A prepares a different one with no shared write paths.

## Shared tasks

- [ ] A-INT-T001 **G0/G1, contract checkpoint** — Confirm named A/B review, P8 readiness and the contract-only commit on staging. Check `docs/api/`, `checks/pa3-contract-review.md` and the decision register against the reviewed SHA. Recheck latest green staging and actual Git authors. Before each assistant request, capture genuine checkpoints once eligible. Record any missed checkpoint honestly. **Depends on** A-INT-T003. **Evidence and gate** Contract diff, approval and staging check in `checks/pa3-contract-review.md`. Owner A+B; reviewers A and B on their counterpart's changes. **Actual result** PENDING. **Commit** PENDING.
- [ ] A-INT-T002 **Wave 1, baseline characterization** — Re-run the existing B tests and production smoke using the exact seed, including S01, A01/A02, CV ownership, revisions, expectedDecision and idempotent notices. For HTTP replay use the proven B-only read from committed contract text and assert 22 requests. **Depends on** None. Read-only characterization precedes the checkpoint. **Evidence and gate** `tests/pa3-mock.test.mjs`, `scripts/check-pa3.mjs`, `scripts/check-public-campaign.mjs`, `checks/pa3-member-b.md`. Owner A; reviewer B. **Actual result** PENDING. **Commit** PENDING.
- [ ] A-INT-T003 **Wave 1, integrated replay harness** — Check for an official checker or instructor-supplied instructions. If available, record its exact version and invocation. Prepare a separately reviewed harness-only change before T001: pin all original 22 B pairs, preserve every assertion and structurally validate all 44 pairs without sending unimplemented endpoints. Add a full-provider lane required at T011 and final CI to run the 44-pair ledger with LF/CRLF, returned IDs, Student B, curl/multipart fixture bytes and separate CSV headers. Assert the exact executed example count, preserving all B status, JSON, PDF and CSV assertions. Parser failure is not behavioral RED. **Depends on** A-INT-T002. **Evidence and gate** `tests/pa3-mock.test.mjs`, `docs/api/README.md`, `checks/pa3-contract-review.md`. Owner A; reviewer B. Gate: all 22 B assertions still run and pass in the B baseline lane. **Actual result** PENDING. **Commit** PENDING.
- [ ] A-INT-T004 **Wave 1, shared provider RED** — In proposed `tests/pa3-a-mock.test.mjs` write and run “two campaign IDs resolve isolated create/read and nullable default setup state”. Expected failure: the existing provider accepts one campaign ID. Use actual HTTP and a documented creation prerequisite. Preserve the original RED reason before reshaping state. **Depends on** A-INT-T001. **Evidence and gate** Proposed `checks/pa3-a-verification.md`. Owner A; reviewer B. Gate: the test reaches the intended behavior and is committed separately. **Actual result** PENDING. **Commit** PENDING.
- [ ] A-INT-T005 **Wave 1, shared provider GREEN** — In `mock/server.mjs` and `mock/schedule.mjs`, scope records by campaign, keep a shared clock and preserve seeded stable IDs and revision. Implement the minimum campaign create/read seam needed by T004. Refactor adapters behind existing B projections and keep one mock process. M03 adds remaining lifecycle behavior. **Depends on** A-INT-T004. **Evidence and gate** `mock/README.md` Changes and proposed `checks/pa3-a-verification.md`. Owner A; reviewer B. Gate: unchanged T004 and B characterization pass. **Actual result** PENDING. **Commit** PENDING.
- [ ] A-INT-T006 **Wave 1, shell and auth gate** — Run B public and protected route checks from production preview through one router, one session provider and M01. Confirm known routes and Back, preserved Apply query, preserved scoped B data, no private flash after logout, and same-session Retry. Verify router dependency decision before editing `client/package.json`, `client/package-lock.json`, root package/lock or router sources. **Depends on** A-M00-T031 and A-M02-T031. **Evidence and gate** `scripts/check-public-campaign.mjs`, `scripts/check-pa3.mjs`, proposed `checks/pa3-a-verification.md`. Owner A; reviewer B. **Actual result** PENDING. **Commit** PENDING.
- [ ] A-INT-T007 **Wave 2, campaign/organization handoffs** — After M04/M05 frontend GREEN, add separate RED/GREEN for publication through UI-created departments/positions. Assign null setup first-save and pre-generation 404 adapters to `client/src/features/pa3/Setup.jsx` and `client/src/features/pa3/Schedule.jsx`; direct-open RED checks actionable prerequisites, catalogue/role scope, no null dereference and unchanged configured B responses. Run C3 → B C1/C4 against new saved position IDs, with indexed publication errors and before/after campaign selection. Confirm the seeded deep routes and scopes stay usable. Preserve the existing setup validity and old seed. **Depends on** A-M03-T031, A-M04-T031 and A-M05-T031. **Evidence and gate** `scripts/check-public-campaign.mjs`, proposed `scripts/check-pa3-a.mjs` and `checks/pa3-a-verification.md`. Owner A; reviewer B. **Actual result** PENDING. **Commit** PENDING.
- [ ] A-INT-T008 **Wave 2, submission provider gate** — Check the M10/M11 provider slice for two independent position IDs, duplicate 409, 300/301 tokens, file bound, closed rejection, no extra write and authorized CV. Ensure B scheduler sees the same application objects. **Depends on** A-INT-T007, A-M10-T012 and A-M11-T012. **Evidence and gate** Proposed `tests/pa3-a-mock.test.mjs` and `checks/pa3-a-verification.md`. Owner A; reviewer B. **Actual result** PENDING. **Commit** PENDING.
- [ ] A-INT-T009 **Wave 3, review and projection gate** — After asserting seeded B setup/existing shortlisted records and a new campaign setup/accepted submissions/shortlist, run separate HTTP RED/GREEN for nonempty schedule isolation before integrating C9. Run C7 review list and selected drawer, approved CSV semantics, and screen one application without touching its sibling. Verify stale/locked writes and C6 confirmed/published projections agree with B. Allow the initial owned row to exist before completing the C5 redirect and file-field UI. **Depends on** A-INT-T008, A-M12-T031, A-M13-T031, A-M14-T031, A-M15-T031 and A-M24-T031. **Evidence and gate** Proposed `scripts/check-pa3-a.mjs` and `checks/pa3-a-verification.md`. Owner A; reviewer B. **Actual result** PENDING. **Commit** PENDING.
- [ ] A-INT-T010 **Wave 3, application UI handoff gate** — After A views exist, add final Executive alias/API-only RED/GREEN: poison PA2 localStorage fixtures and assert displayed business data comes from HTTP. Complete the C1 → sign-in → C5 → My Applications walkthrough using real app links. Verify the CV field and selected availability retain values after refusal and duplicate opens the right row. Exercise the same submissions in review and setup. **Depends on** A-INT-T009, A-M10-T031 and A-M11-T031. **Evidence and gate** Proposed `scripts/check-pa3-a.mjs` and `checks/pa3-a-verification.md`. Owner A; reviewer B. **Actual result** PENDING. **Commit** PENDING.
- [ ] A-INT-T011 **Wave 4, build and replay** — Run root formatter, lint, tests and build. Replay all 44 examples on one fresh normal mock, compare roles, status/shape and B seed data, and inspect mock requests for undocumented paths and excessive reads. Verify a real staging run against the exact candidate after peer review. **Depends on** A-INT-T010. **Evidence and gate** `package.json`, `client/dist/`, `tests/pa3-mock.test.mjs`, `checks/pa3-contract-review.md` and CI logs. Owners A+B; independent peer reviewers. **Actual result** PENDING. **Commit** PENDING.
- [ ] A-INT-T012 **Wave 4, product walkthrough** — Run the [shared walkthrough](plan.md#default-walkthrough-and-regression-fixtures) in built production preview using normal UI actions. Follow both newly submitted IDs through confirmation and publish exactly one result. Separately verify seeded A01/A02 and actual named conflicts, stale revision, repeat publish, wrong-role and unrelated CV/results. **Depends on** A-INT-T011. **Evidence and gate** Proposed `scripts/check-pa3-a.mjs`, `checks/pa3-integrated-verification.md`, `screenshots/pa3/` and exact commit. Owners A+B; peer reviewers. **Actual result** PENDING. **Commit** PENDING.
- [ ] A-INT-T013 **Wave 4, routes/forms/modes/HTML** — Execute the [matrix](plan.md#verification-matrix) across widths and applicable modes. Include every main form, documented direct routes, role denial, history Back and fresh restart + Retry. Verify offline network, accessibility, clipping, target sizes and rendered HTML through Nu/W3C. Save inspection output. **Depends on** A-INT-T012. **Evidence and gate** `scripts/browser-check.mjs`, proposed `scripts/check-pa3-a.mjs`, `.cache/browser-check/`, `screenshots/pa3/` and proposed `checks/pa3-integrated-verification.md`. Owners A+B; peer reviewers. **Actual result** PENDING. **Commit** PENDING.
- [ ] A-INT-T014 **Wave 4, release documents and traceability** — Update the seven `FRONTEND.md` sections: team, run, accounts, routes with prerequisites and endpoints, product-owner decisions, libraries, and Not done. Validate actual prompt history in `brief.md` and rules. Link real per-task evidence in `AI-LOG.md`, `traceability.md` and the nine-row `SELF_ASSESSMENT_REPORT.md`. Record genuine incidents and corrections if observed. **Depends on** A-INT-T011, A-INT-T012 and A-INT-T013. **Evidence and gate** Release docs and proposed `checks/pa3-integrated-verification.md`. Owner A; reviewer B. Gate: no unsupported score/evidence claims. **Actual result** PENDING. **Commit** PENDING.
- [ ] A-INT-T015 **Wave 4, independent candidate review and package** — Re-run key checks from the exact reviewed candidate and verify the build is from its final source. Inspect the submission zip for `.git`, `client/dist`, `mock/data`, `docs/api`, rules, evidence and the seven-section FRONTEND. Exclude all `node_modules`, `.env` and sensitive material. Verify ascending student IDs and actual score in the filename. Record owner release decision. **Depends on** A-INT-T014. **Evidence and gate** Proposed `checks/pa3-integrated-verification.md`, `SELF_ASSESSMENT_REPORT.md` and the final team archive. Owners A+B; independent reviewer. Gate: actual review and human release approval. **Actual result** PENDING. **Commit** PENDING.

## Requirement and acceptance dependencies

- A-INT-T001–T005 cover A-INT-FR-002/006 and the contract and provider prerequisites for C1–C11.
- A-INT-T006 covers A-INT-FR-001/002/004 and A-M00/M02 acceptance.
- A-INT-T007–T010 cover A-INT-FR-001–005 and the M03–M05, M10–M15 and M24 module acceptance linked in [traceability](traceability.md).
- A-INT-T011–T015 cover A-INT-FR-001–006 and A-INT-AC-001–008. Score only observed results using the [rubric matrix](rubric-matrix.md).

## Component tooling and evidence prerequisites

Before client behavior RED, A prepares a separately reviewed dependency change for React Router, Vitest, React Testing Library and jsdom, lockfiles and root `test:client` invoking `vitest run`. T001 records named B review. Every frontend T021 adds component behavior RED in proposed `client/src/features/pa3/__tests__/` and retains production browser checks; T022 passes unchanged assertions and T031 runs `npm run test:client`. This script is planned, not installed. No constitution amendment is needed. T003 preserves all B assertions and changes no provider/consumer behavior. T011 requires full-lane CI activation.

T013 records root clientWidth equal to requested 360/768/1280 and scrollWidth <= clientWidth, with inspection for masked clipping. Retry success uses seed-stable IDs and the same tab token after restart. A separate temporary-ID reset case expects missing-record feedback and cleared private content; prepare confirmed fixtures anew for detail checks. T014 preserves available verbatim prompts and labels summaries/gaps honestly.

## Fresh-review corrections

T003 must pass on both repository states: precontract staging contains exactly 22 B pairs; the contract-only candidate contains 44 pairs. Validate the exact expected inventory for each reviewed revision, never infer success from zero extracted cases. The final full-provider lane always requires 44.

M00 T001 must verify named dependency/lockfile review before any router or test-tooling edit; T006 rechecks that evidence after GREEN. M00 T021/T022 and T006 own migration of `scripts/browser-check.mjs`, which currently starts Vite without mock/sign-in and expects legacy headings. Preserve historical PA2 evidence and equivalent coverage; start the local mock, sign in, test guards and explicitly tracked interim prerequisites. Each owning module adds its real PA3 alias assertions, completed at T010. Keep root CI browser checks enabled and require the existing B production smokes; do not bypass failing assertions without replacing their intended coverage.

Tooling configuration must select Vitest `environment: "jsdom"` and root CI must invoke `npm run test:client`. T010 and other cross-module assertions that already pass are characterization, not invented RED; add separate RED only for genuinely missing required behavior. A-INT-T012 verifies Schedule.jsx completion control once confirmation prerequisites exist.

T007 opens active no-ID routes and explicit `?campaignId=recruitment-2026` B routes after publication, asserting no cross-campaign data. T009 asserts both schedule DTOs are nonempty and mutations stay scoped without changing the closed B seed into a submission fixture.

For FINAL-03, T001 reviews the proposed room policy in `docs/api/04-interview-setup.md`. T009 exercises a new campaign dated 2026-11-10 with selected-room generation and confirms no cross-campaign change to the Nov 7 seed. Include a negative unselected-room case and a room-overlap refusal. T012 proves confirmation through UI. Record results only after running each case.

## Evidence required for the maximum rubric claim

- T006: From production preview, test direct open, reload, Back, explicit 404, safe sign-in return and role denial. Inspect API headers after sign-in, including public reads, and verify logout clears private content.
- T007–T010: Demonstrate positive and negative form cases for C3/C4/C5/C7/C8/C10/C11. Verify visible labels, indexed validation, API errors beside the field, retained values and one request per submit. Follow two positions from one applicant and prove a decision on one leaves the other unchanged.
- T011: Require the 44-example live replay with status and response checks, keep the 22 B regressions, and compare UI traffic against the endpoint table. Record the executed counts and branch SHA.
- T012: Record one continuous C1–C11 walkthrough in a fresh default mock with all roles and real app navigation. Record explicit A01/A02 evidence and verify independent C11 publication and owner-only notice.
- T013: Record four mock modes and same-session Retry. For each documented route at 360/768/1280, check root width, clipping, labels, landmarks, and 44 px standalone controls at 360. Validate rendered HTML and save measurements, outputs and captures.
- T014–T015: Add observed evidence to each rubric row, actual prompts in order where available, genuine corrections with the triggering check, and Git chronology. Keep historical gaps visible. Review the exact build and package before claiming the final score.

M03 draft update now has separate evidence in `checks/pa3-a-verification.md`. Publication, UI acceptance and later gates remain open.

## Integrated branch execution results

The requester authorized a feature branch and staging PR without waiting for
Member B review. The prerequisite decision is recorded separately from evidence
of peer review. See the [decision record](../../../docs/decisions/PA3-A-integration-decisions.md)
and the [verification report](../../../checks/pa3-integrated-verification.md).

- [x] T002–T003 local baseline and full replay. The original 22 cases and all
  44 ordered current cases ran and passed independently.
- [x] T004–T005 provider isolation. Historical draft and setup RED checkpoints
  remain in history. The browser run compared seeded and new schedules
  through generation and confirmation.
- [x] T006–T008 locally verified. HashRouter and shared session, publish through
  nested rows, first scoped setup save, and controlled multipart submission
  passed through the API and browser.
- [x] T009–T010 locally verified. Review filters, two decisions, CSV, confirmed
  owned projection, duplicate handoff and API-backed compatibility aliases
  passed. The old PA2 storage was populated with unrelated values for the test.
- [x] T012–T013 locally verified. New-campaign C1–C11, the seeded workflow,
  four modes, case-specific authorization, widths and Nu validation passed.
- [x] T014 local evidence. Frontend instructions, screenshots, audit trail and
  self-assessment are recorded on this branch.
- [ ] T011 remote CI result. Local lint, formatting, both test suites, both
  builds and live replay passed. Remote CI follows the staging PR.
- [ ] T015 course scoring and release decision remain external. The artifact
  is built separately from the exact Git candidate for the project archive.
