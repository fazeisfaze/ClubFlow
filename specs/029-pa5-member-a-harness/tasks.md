# Tasks — PA5 Member A Harness and AI Dossier

## Phase 1 — Setup

- [X] T001 Resolve the feature and prepare the design in `specs/029-pa5-member-a-harness/plan.md`.

## Phase 2 — Evidence baseline

- [X] T002 Inspect `AGENTS.md`, `AI-LOG.md`, and `.github/workflows/ci.yml` history and query the recorded hosted run pair.

## Phase 3 — US1 Rules and incidents

Independent test: Open every listed rule revision and the incident correction diffs.

- [X] T003 [US1] Add the PA5 rules draft in `AGENTS.md` and write the seven required sections with rule timeline and verified incidents in `HARNESS.md`.

## Phase 4 — US2 Log and human gates

Independent test: Check that older log entries are intact and that the human gate entries name their evidence.

- [X] T004 [US2] Append actual request and work entries in `brief.md` and `AI-LOG.md`, and document human gates and audit limits in `HARNESS.md`.
- [ ] T005 [US2] Compare archived PA2–PA4 submissions against `AI-LOG.md` once the team supplies them.

## Phase 5 — US3 Gate reproduction

Independent test: Compare `HARNESS.md` commands against the workflow and reconcile locally observed and hosted results.

- [X] T006 [US3] Document real gate commands and known red evidence in `HARNESS.md` and capture local results in `checks/pa5-member-a.md`.
- [ ] T007 [US3] Reconcile B's multi-milestone capture and tagged checkout output in `checks/ci-runs.png` and `checks/gates-final.txt`.

## Phase 6 — US4 Claim and release

Independent test: Recalculate six score rows and compare the verified, submitted and demo revision.

- [X] T008 [US4] Preserve the PA3 assessment in `checks/pa3-self-assessment.md` and draft the root `SELF_ASSESSMENT_REPORT.md` with six evidence-based rows.
- [ ] T009 [US4] Obtain the independent team review of `HARNESS.md`, reconcile B's release proof against `SELF_ASSESSMENT_REPORT.md`, and confirm the approved release and demo SHA.

## Final verification

- [X] T010 Check dossier links, hashes, score arithmetic and append-only log changes in `checks/pa5-member-a.md`.

## Dependencies

T001 → T002 → T003/T004/T006. T008 depends on the available findings from those three tasks. T010 validates the local work independently of T005/T007/T009. US1 and the US3 workflow inventory can be prepared independently using the rule history and CI definitions. Review the dossier first, then close the release handoff when the required original artifacts are available.

## Execution checkpoint — 2026-12-07

The requester authorized Member A to proceed without Member B review. T005 compared the local group-project PA2 and PA3 archives. The PA2 log has four discrepancies and PA4 remains unavailable. T007 now has `checks/ci-runs.png` and a supplemental red-to-green capture. T007 and T009 still require a single integrated release commit and gate output from its fresh checkout. The PA5 branch has only the readiness backend and the PA4 Go build is on a separate branch. See the [archive and release follow-up](../../checks/pa5-member-a.md#archive-and-release-follow-up).
