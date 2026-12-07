# Feature Specification — PA5 Member A Harness and AI Dossier

**Feature branch** `docs/pa5-member-a-harness` · **Created** 2026-12-07 · **Status** Draft for team review

**Input** “Build the specification for Member A’s PA5 work based on ClubFlow_FINAL_MASTER_PLAN.”

**Sources** The supplied `ClubFlow_FINAL_MASTER_PLAN.md` assigns ownership in §3 and L13, G9 in §7, evidence requirements in §§10.4–10.5 and 12.3, submission in §§13.4 and 13.6, and module evidence in Appendix A. The course handout `PA5-rubric-harness-and-ai-dossier.pdf`, supplied in the sibling `Final-Project-Document/` folder, governs scoring and submission. See also the [ClubFlow constitution](../../.specify/memory/constitution.md), Articles X–XIII.

**Scope** Member A owns the PA5 dossier, including the rules-file review and timeline, `AI-LOG.md` quality, incident review, human gates, and the team's rubric self-assessment. Member B owns the CI evidence, fresh-checkout verification, and release packaging. Both members supply evidence for their work and review the shared dossier. PA5 hands in the existing product build for PA6 under G9. Product changes continue under their PA4 module specifications and the existing contract.

**Course deadline** 7 December 2026 at 22:00 (Asia/Ho_Chi_Minh), per the PA5 rubric.

## User Scenarios & Testing

### US1 — Trace the assistant's rules and the incidents behind them (P1)

As a grader, I can follow the rules used by the assistant and inspect what changed after the team caught a mistake.

**Independent test** Review the rules file and its Git revisions, then open the cited incident records and fix diffs using repository history.

1. **Given** the current `AGENTS.md`, **when** a teammate unfamiliar with the harness reads it in about two minutes, **then** they can identify the current stack, commands, conventions, and prohibited actions and match the commands to `HARNESS.md`. (FR-001)
2. **Given** every observed change to the rules file since its introduction, **when** a reviewer follows the timeline, **then** each row connects a date, commit, line change and trigger, and at least two changed lines can be traced to an incident or an `AI-LOG.md` entry. (FR-002)
3. **Given** the Self-review section, **when** a grader checks each incident's detector and correction diff, **then** at least three distinct assistant mistakes are verifiable across at least two milestones, at least one was caught by an automated gate, and each has a documented rule change or a reason no rule was added. (FR-003)
4. **Given** the dossier, **when** a reviewer counts its sections, **then** all seven required sections are present and Team identifies each member's full name, student ID and contribution. (FR-004)

### US2 — Verify each member's record and the decisions people kept (P1)

As a teammate or grader, I can check the team's use of assistants and identify which consequential decisions the team retained.

**Independent test** Compare available PA2–PA4 submissions and Git history with the root log, then trace the named human gates to their records.

1. **Given** earlier milestone logs and the current root `AI-LOG.md`, **when** a reviewer compares them, **then** the earlier entries are preserved, corrections are appended as dated entries, and each member's significant work has specific, traceable records. (FR-005)
2. **Given** a human-gated action, **when** a reviewer checks whether it took place, **then** the record identifies the approval authority and, for an action that ran, the actual human approver or operator and the supporting record. At least one real decision to keep work with the team links to `Tool: none` or `Rejected` and gives a reason. (FR-006)
3. **Given** the environment template and submission history, **when** a reviewer checks the privacy and secret-handling evidence, **then** the template exposes only variable names and safe example placeholders, and any verified historical exposure is recorded with its mitigation and effect on the claim. (FR-007)
4. **Given** the recorded history of the rules, gates and log, **when** a grader opens the cited commits, **then** the changes have authentic dates, authors and scopes, and the dossier represents mixed or late changes as they occurred. (FR-008)

### US3 — Reproduce the documented gates (P1, Member B handoff)

As a grader, I can run the same gates from a fresh copy and check the corresponding failures and corrections.

**Independent test** Follow the setup and gate instructions in a clean copy of the `final` commit, then compare the terminal output and CI evidence with the dossier.

1. **Given** a fresh copy and the documented prerequisites, **when** a reviewer follows the instructions, **then** the formatter check, linter and tests each run as a documented command in the stated directory, CI runs the same commands on every push, and their results are observable. (FR-009)
2. **Given** a real historical violation for a gate, **when** the grader follows its run or commit, **then** the evidence shows the gate failing on the violation. The Actions capture covers more than one milestone and connects a red run to the commit that fixed it and the green result. (FR-009, FR-010)
3. **Given** a gate fails in the final checkout or its historical red evidence is unavailable, **when** A incorporates B's handoff, **then** the dossier identifies what failed and why, or marks the evidence gap and reflects it in the score claim. (FR-010, FR-011)

### US4 — Submit a defensible score and identify the demo build (P1, shared release)

As a release reviewer, I can check what the team claims and verify that PA5 and PA6 use the same build.

**Independent test** Recalculate the report total, inspect the archive, and compare the submitted commit, the verification record, and the PA6 demo checkout.

1. **Given** the PA5 self-assessment, **when** a reviewer opens all six rubric rows, **then** each claimed score has specific evidence, known gaps appear under What We Did Not Manage, and the row total matches the archive name. (FR-011)
2. **Given** B's verified G9 candidate and recorded team approval, **when** the archive is prepared, **then** its repository and the PA6 demo resolve to the verified `final` commit and its gate output identifies the same commit. The archive contains the repository history, the built frontend and the Go backend, and the required dossier files. (FR-012)

### Edge Cases

- A local test failure can support a gate or incident only when its provenance is verifiable. A hosted red-to-green claim requires actual Actions evidence. Two runs from one milestone count as one milestone.
- A skipped, cancelled, or unrelated failure cannot establish that the named gate detected the claimed violation. If a check was legitimately narrowed, retain the original evidence and cite the reviewed rationale.
- If a fix SHA is inaccessible, the cited diff contradicts the account, or a prior hand-in is unavailable for comparison, record the precise gap and reduce the relevant claim. The Git record controls any historical conflict.
- If a gate fails on the release candidate, link the failed command and cause before deciding release readiness. A change to the build or gates after candidacy requires fresh verification of the resulting commit before both hand-in and demo can identify it as `final`.
- For the dossier, verify high-impact product actions on disposable fixtures. If no genuine real-data action was performed, document the applicable restriction and the actual disposition. A historical secret exposure requires human remediation and a truthful log entry even if the value was removed in a later commit.

## Requirements

### Functional Requirements

- **FR-001** — A MUST provide a project-specific `AGENTS.md` readable in about two minutes. It MUST describe the actual stack and conventions, the runnable commands used by the harness, and rules against committing secrets or real CVs, changing the schema outside migrations, and suppressing failures to obtain a pass.
- **FR-002** — A MUST document one timeline row per rules-file change since creation with the date, existing commit, affected line and triggering incident, log entry or team decision. At least two lines MUST trace through the timeline to incident or log evidence.
- **FR-003** — A MUST document at least three distinct and verifiable assistant mistakes from at least two milestones. Each record MUST identify the output, named detector, correction commit, and linked rule change or rationale for retaining the existing rules. At least one detector MUST be an automated gate. The team MUST report any shortfall as a rubric gap.
- **FR-004** — A MUST deliver an English `HARNESS.md` with all seven rubric sections, in order. **Team** lists both full names, IDs and contributions. Include **The gates**, **How to run them**, **Rules-file timeline**, **Self-review**, and **Human gates**. End with **What we would change**, a paragraph naming the first gate the team would set up next time and why.
- **FR-005** — A MUST maintain one English root `AI-LOG.md` from PA2 through PA5. Each member MUST supply dated entries for their work with the actor, tool, actual request, concrete Changed and Rejected details, and available check and commit or PR references. Preserve previous submitted entries verbatim and append dated corrections. Keep actual PA5 instructions in `brief.md`.
- **FR-006** — A MUST document the approval authority, actual operator or approver where an action occurred, outcome and evidence for each human gate. Cover destructive DB reset or migration, contract or significant schema changes, protected-branch merge, consequential schedule confirmation and result publication, handling of real CVs, the `final` tag and submission, and changes the team cannot yet explain. Point to a real team-retained decision, its reason and its matching `Tool: none` or `Rejected` entry. Existing project approvals govern approval authority and human review.
- **FR-007** — The dossier and archive MUST omit live secrets, private applicant data and uploaded CVs. Supply `.env.example` with variables and safe placeholders. Review the submission and available history for exposure. If the team confirms a past exposure, record the mitigation and remaining rubric implications without reproducing the secret.
- **FR-008** — A MUST trace rules, gate configuration, tests and log changes to authentic Git history. New harness work MUST use separate, descriptive, timely commits for changes to rules, gates and the log under the identity of the actual contributor. Record historical mixed or reconstructed commits as such.
- **FR-009** — A MUST incorporate B's verified gates into `HARNESS.md`. Provide one row per gate with its purpose, tool, command and working directory, execution point, introduction commit and an actual red run or commit. The fresh-copy instructions MUST include setup, disposable database and environment prerequisites where applicable, and the repository's Actions link. Formatter, lint and tests MUST each have an executable command, fail on applicable violations, and run consistently in CI on every push and on the required PRs. A missing genuine failure record MUST be listed as a gap.
- **FR-010** — B MUST provide `checks/gates-final.txt` with genuine terminal output for every gate listed in `HARNESS.md` from a fresh checkout of the final commit. B MUST provide `checks/ci-runs.png` with authentic Actions history from more than one milestone and references to at least one red run, its correcting commit and the succeeding green run. A MUST reconcile the dossier with these artifacts and document exact failures and causes where applicable.
- **FR-011** — A MUST prepare the English PA5 `SELF_ASSESSMENT_REPORT.md` with a row for each of the six official criteria, its maximum, the claimed marks, and precise evidence for the claim. Include the arithmetic total and What We Did Not Manage. Both members MUST review the evidence and score; unresolved or unverified items MUST be reflected in the claim.
- **FR-012** — B MUST prepare one team archive named `<ID1>-<ID2>_<claimed-total>.zip` with student IDs in ascending order and the total from the report. The archive MUST include the repository folder with its `.git/` history, final frontend and backend including `client/dist/`, and all PA5 deliverables. Exclude installed dependencies, private environment files and runtime uploads. G9 depends on verified G7 and genuine release evidence. Create the `final` tag and submit only after the applicable human approval. The verified commit MUST match the submitted and PA6 demo build.

### Key Entities

- **Rule revision** — Rules-file date, commit, changed line and trigger, with a link to the underlying decision, incident or log entry.
- **Gate record** — Purpose, command, prerequisites, execution location, introducing commit, and observed failure or evidence gap.
- **Incident** — Milestone, assistant output, detector, correction commit, and linked rule change or rationale.
- **AI activity entry** — Dated member, tool, request, Changed and Rejected details, and supporting evidence.
- **Human gate record** — Action, approving authority, actual approver or operator if applicable, disposition, and source.
- **Release evidence** — Fresh-checkout logs, Actions history, dossier and self-assessment, all tied to verifiable source references and the release commit where applicable.

## Success Criteria

### Measurable Outcomes

These are the six rubric maxima and their evidence targets. The team claims points only after checking the artifacts.

| ID | PA5 criterion | Max | Verifiable outcome | Lead |
| --- | --- | ---: | --- | --- |
| SC-001 | 1. Rules file and evolution | 15 | A reviewer can read the rules in about two minutes and trace at least two rule lines to incident or log evidence through the timeline. FR-001–002 | A |
| SC-002 | 2. Gates that run and can fail | 25 | All three core gate types run from the fresh `final` checkout with the commands documented and used in CI. Each listed gate has a verifiable red example for the full target. Actions evidence spans at least two milestones and shows at least one linked red/fix/green sequence. FR-009–010 | B supplies evidence, A documents and reviews |
| SC-003 | 3. Self-review | 25 | At least three verified assistant incidents span at least two milestones, with at least one automated detector and a verifiable correction commit for every incident. FR-003–004 | A |
| SC-004 | 4. AI log for the whole project | 20 | One root log covers both members and every milestone from PA2 through PA5. A reviewer can compare available submitted entries and match three sampled entries to the underlying commits. FR-005 | A, with B's entries |
| SC-005 | 5. Human gates | 10 | Every listed action has an accountable human role and recorded outcome where applicable. At least one team-retained action has a reason and matching log entry, and the evidence supports the secret-handling claim. FR-006–007 | A, with team confirmation |
| SC-006 | 6. Harness commit history | 5 | The full target requires separate contemporaneous rules, gate and log commits by the actual contributors. Score later history splits in the mixed-commit band under the rubric. FR-008 | A and B |
| | **Rubric total** | **100** | | |

- **SC-007** — The submitted archive includes all seven `HARNESS.md` sections, six populated self-assessment rows, both required check artifacts and one matching `final` commit for verification, hand-in and demo. FR-004, FR-010–012.

## Assumptions

- This is one cross-cutting PA5 specification. Member A verifies evidence from M00, M02–M05, M10–M15 and M24 as applicable to the dossier. The [Member A module index](../PA3-member-A.md#module-index), [HTTP contract](../../docs/api/README.md) and Master Plan Appendix A describe the underlying product behavior. PA5 evaluates the harness and relies on existing product acceptance for final-build readiness.
- A can begin the rules timeline, log audit, incident review and human-gate documentation independently. B supplies the working gate inventory, original red/green run references and screenshot, the fresh-checkout terminal output, and the final commit and archive verification. Both members validate the self-assessment before release.
- The [current harness](../../HARNESS.md), [CI validation notes](../../checks/ci-validation.md) and [root log](../../AI-LOG.md) are evidence sources to verify against history. At drafting, the local checkout has no `final` tag, `checks/gates-final.txt` or `checks/ci-runs.png`. Archived PA2–PA4 submissions and hosted run outcomes are pending team verification. The root log records a PA2 history split on 9 November 2026. Review the affected commits under SC-006.
- The final build retains the approved Go grading path and the complete C1–C11 real-API flow. B's release handoff identifies the verified source revision and includes evidence collected from that revision. The submission archive may include the verification output collected after checkout alongside the versioned build, with the same build commit used in PA6.
