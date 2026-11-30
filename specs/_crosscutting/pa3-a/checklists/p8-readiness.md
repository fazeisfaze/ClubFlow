# P8 readiness checklist — PA3 Member A

**Purpose** Validate spec, contract and task quality before implementation.
**Created** 2026-11-30 · **Inputs** [Audit report](../../../../checks/pa3-a-spec-audit.md), [Requirements index](../../../PA3-member-A.md), [Shared tasks](../tasks.md)

Checked items below mean the corrected documents specify the requirement, not that the implementation passed it. External approvals, runtime results and fresh review stay unchecked until evidenced.

## Approvals and sequencing

- [x] Is every pending approval linked to an actual reviewer, date and artifact, including the contract-only staging SHA and router dependency review? [PA3-AUD-01]
- [x] Is the contract-only checkpoint compatible with green CI while all 22 B example assertions remain enforced and the 44-example lane has an explicit activation gate? [PA3-AUD-02]
- [x] Are the example bindings and multipart format compatible with the actual grading checker? [PA3-AUD-12]
- [x] Is each planned RED distinguishable from a missing fixture prerequisite, a parser failure and already-passing characterization? [PA3-AUD-02, PA3-AUD-05/06]
- [x] Does the approved client test stack match the constitution, task commands and dependency approval? [PA3-AUD-09]
- [x] Can the provider isolation RED reach its intended behavior with valid campaign, setup, application and screening prerequisites? [PA3-AUD-08]

## Scope and traceability

- [x] Can a grader follow one new campaign's UI through submitted, screened, scheduled, confirmed, assessed and individually published records without leaving the session? [PA3-AUD-03]
- [x] Are directly opened B routes still attributable to their seeded campaign even after public selection changes? [PA3-AUD-03/06]
- [x] Does the contract define who can advance the mock clock and the effect on other campaign records? [PA3-AUD-03]
- [x] Does each main screen obtain its applicable dates from a documented, role-appropriate projection of that campaign's timeline? [PA3-AUD-10]
- [x] Do submission and campaign publication use the same active-campaign policy, including direct requests to a superseded campaign? [PA3-AUD-11]
- [x] Do authenticated API requests carry Bearer even when the resource is also public? [PA3-AUD-13]
- [x] Do review statistics distinguish unique applicants from multiple applications by the same person? [PA3-AUD-14]
- [x] Are no-setup and no-draft response shapes, first-create defaults and corresponding B adapter ownership assigned to precise tasks? [PA3-AUD-04]
- [x] Can the campaign publish positive case reach a valid department and position with only its declared prerequisites? [PA3-AUD-05]
- [x] Are route preservation and final elimination of PA2 business state traced to separate testable checkpoints? [PA3-AUD-06]

## Evidence and fresh review

- [x] Are actual prompt inputs, corrections and observed verification outcomes preserved in chronological order? [PA3-AUD-07]
- [x] Has a fresh reviewer checked the corrected spec, plan, tasks, contract and the original B compatibility baseline?
- [x] Do all rubric rows state measurable targets and observed versus pending results, without claiming a submission score from planning evidence?
- [x] Does the matrix assert root client and scroll widths against each configured viewport and rule out masked clipping? [PA3-AUD-15]
- [x] Are successful Retry after restart and recovery from a vanished temporary record covered by distinct fixture scenarios? [PA3-AUD-16]

## P9 release evidence (still required)

- [x] Reviewed harness preparation runs all 22 B assertions, validates 44 pairs structurally and defines mandatory full-lane CI activation at T011.
- [x] Named B review covers revised contracts, React Router and constitution-required Vitest/RTL/jsdom dependencies.
- [x] Reviewed contract-only commit is on staging with passing CI for that exact SHA.
- [x] Grading clarification covers fresh IDs versus A01/A02, and the official checker accepts replay syntax.
- [x] Fresh independent review and human acceptance reference this corrected candidate.

See the audit remediation table for corrected plans versus pending implementation/evidence. P9 implementation remains gated.

- [x] Is legacy root browser CI migration assigned before the router merge, with mock/login, preserved coverage and final alias checks? [PA3-AUD-17; document-level only]
- [x] Has the migrated root browser CI actually passed on the reviewed candidate? [PA3-AUD-17]

## Final review verdict

**NOT READY for dependent provider and consumer changes.** Requester authorized starting P9 preparation with the Member B checklist incomplete. See the final readiness table and compatibility matrix in the [audit](../../../../checks/pa3-a-spec-audit.md#final-readiness-review--2026-11-30).

- [x] PASS locally. Exactly 22 preserved B pairs execute, and 44 ordered candidate pairs are validated structurally (FINAL-01).
- [x] DOCUMENTED. Full live replay is mandatory at T011 and needs implementation and CI evidence (FINAL-01).
- [x] BLOCKED. Official checker behavior and grading interpretation of fresh IDs are unverified (FINAL-02, FINAL-11).
- [x] FAIL. New campaign needs a reviewed room-date rule and positive generation test (FINAL-03).
- [x] FAIL. Executive route scope, historical notification labels and Bearer on signed-in public reads need regression coverage (FINAL-04/05).
- [x] DOCUMENTED. Shared session, API-only aliases, PA3 browser CI, scoped provider, nullable setup and recovery require runtime evidence (FINAL-06/08/09/10).
- [x] BLOCKED. Named dependency and contract approvals plus green staging SHA are pending (FINAL-07/12).
- [x] NOT RUN. Integrated C1–C11, all modes and widths, rendered HTML and full replay (FINAL-11).
