# PA3 Member A/B integration decisions

The requester approved D01–D05 in the Codex conversation on 30 November 2026. The approval reference below records that decision. A named Member B review and a review artifact are pending. Joint review is required before the corresponding implementation or integration changes.

| ID | Approved decision | Owner | Status | Approval reference | Verification |
| --- | --- | --- | --- | --- | --- |
| D01 | Adopt React Router HashRouter and retain the existing hash URLs. Align route guards, return-to-route behavior, frontend documentation and the constitution. | A + B | APPROVED | Conversation approval, 30 November 2026 | Direct navigation, refresh, Back, 404, sign-in return and role guards |
| D02 | Use one canonical campaign lifecycle with deterministic fixtures and a mock-controlled clock. The default mock walkthrough must support C1–C11 in one running session. Preserve the existing closed and reviewed B fixture for contract replay. | A + B | APPROVED | Conversation approval, 30 November 2026 | Open submission, closed rejection, confirmation gates, full walkthrough, fixture reset and B replay |
| D03 | Use one AuthProvider per tab session with the existing M01 transport. Preserve role names, token behavior and independent demo sessions. | A, reviewed by B | APPROVED | Conversation approval, 30 November 2026 | Login, logout, refresh, role isolation, Bearer token and Retry after mock restart |
| D04 | Extend the existing mock provider into one shared domain state. Preserve per-application decisions, confirmed-state locks, role-scoped visibility and CV access, and schedule CSV. | A + B | APPROVED | Conversation approval, 30 November 2026 | Cross-module consistency, sibling isolation, stale-write rejection, ownership, CSV and B regression checks |
| D05 | Use docs/api/ as the canonical HTTP contract. Jointly review the existing B interfaces before adding dependent A examples or changing shared schemas. Document every contract change before implementation. | A + B | APPROVED | Conversation approval, 30 November 2026 | Contract review, complete replay, change history and provider/consumer consistency |

## Technical assessment

- **D01.** App.jsx currently handles hash navigation directly and falls back to the legacy campaign for unknown top-level routes. The constitution specifies BrowserRouter. HashRouter preserves the existing URLs on a static build. Update the constitution and validate return targets against known routes and the signed-in role. [React Router HashRouter](https://reactrouter.com/api/declarative-routers/HashRouter)
- **D02.** mock/server.mjs already uses state.today for the public application window and interview completion. Start the default walkthrough with a campaign that supports open submissions. Advance the mock clock beyond closesAt after submission, keep the same applications in memory, and verify that later submissions are refused. Advance past the interview date for assessment and results. Keep the B replay fixture available as a separate run. Keep lifecycle progression independent of the normal, slow, error and empty response modes. A/B still need to specify who advances the clock during grading and the mechanism. Document any HTTP interface in docs/api/ before implementation and describe the grading steps in FRONTEND.md. This approach can use Node built-ins. [Stripe Test Clocks](https://docs.stripe.com/billing/testing/test-clocks/simulate-subscriptions)
- **D03.** Workspace.jsx currently owns the session in sessionStorage. Lift session ownership into a shared React provider and retain M01. Test that logout clears state belonging to the old session and that an error-mode restart supports Retry under the same login.
- **D04.** The mock currently resolves one campaign ID. If a newly created campaign and B's seeded campaign coexist, specify public selection, campaign ID lookup and ownership of related records. Preserve the existing schedule revision and expectedDecision guards.
- **D05.** The current API index still describes B coverage as a draft. Review each dependency explicitly. Record the reviewed endpoints, example order and changes against the provider and consumer before updating the index.

## Spec Kit follow-through

Record the lifecycle requirements and acceptance cases in M03, M10 and the M19–M22 integration scenarios. Follow the same application ID from submission through confirmed schedule and published result. Include the closing-date boundary, campaign selection and role isolation in requirements before planning dependent changes.

## Decision lifecycle

PROPOSED → IN REVIEW → APPROVED → IMPLEMENTED → VERIFIED

Use BLOCKED, REJECTED or SUPERSEDED where applicable. Record actual reviewer names, review dates and PR, commit or documented decision references with joint review. Keep implementation and verification evidence tied to actual work.

## Integration rules

- Obtain approval for new or changed HTTP interfaces before dependent work. Assess merged code against the reviewed contract.
- Follow Red–Green–Refactor for new behavior and preserve existing valid assertions.
- Assign each shared file one designated writer and an independent reviewer.
- Record actual approvals, test results and review references. Preserve existing evidence and commit history.

## P2 governance review

The constitution amendment and AGENTS.md align routing with D01 and describe the staging PR workflow.

| Scope | Reviewer | Date | Decision and reference |
| --- | --- | --- | --- |
| Constitution 1.2.0 | Project requester in the Codex conversation | 2026-11-30 | Approved the constitution and directed the assistant to continue. The requester's identity was not separately confirmed in the conversation. |
| Joint ratification and router dependency | Member B review pending | Pending | Record the named review and actual approval commit before ratification. Record dependency approval before changing the package or lockfile. |

## P3 requirements review

The [Member A requirements index](../../specs/PA3-member-A.md) links all 12 specifications and checklists. The project requester approved the P3 scope in the Codex conversation on 2026-11-30 and directed the assistant to continue. The named Member B review is pending.

## P4 shared decisions

| Question | Proposed disposition | Owner | Status | Approval reference |
| --- | --- | --- | --- | --- |
| Q01 · D02 | Retain B's seed at startup. Create the walkthrough campaign from C3, switch public discovery on publish, and keep B IDs addressable. Advance the mock date by visible Executive close and interview-completion milestones. | A + B, with PO confirmation if needed | PROPOSED | Pending review of milestones, default grading route and replay |
| Q02 · D04 | Refuse broken references, protect old availability windows and new slot IDs, expire drafts after schedule-affecting writes, and enforce confirmed locks across A/B. | A + B | PROPOSED | Pending shared state and stale revision review |
| Q03 · D05 | Propose a 5,000,000-byte PDF limit, whitespace-based 300-word limit, documented fixed student fields and reuse of the protected sample PDF. | A + B | PROPOSED | Pending application schema and boundary review |
| Q04 · D05 | Label campaign-wide status totals separately from match counts, use stable sorting, and export all matching rows without private notes. | A + B | PROPOSED | Pending query and CSV semantics review |

D01/D03's router and session direction remains under the earlier conversation approval. Dependency and lockfile approval is pending joint review. D05's existing B seams were inspected and the current replay passed. Attach the named reviewer, date and review artifact before treating the refined shared decisions, endpoint seams or new replay order as jointly accepted.

[Research and alternatives](../../specs/_crosscutting/pa3-a/research.md) · [Shared state model](../../specs/_crosscutting/pa3-a/data-model.md) · [Contract review inputs](../../specs/_crosscutting/pa3-a/integration-contracts.md)

## P5 contract review

On 2026-11-30 the project requester approved the P4 proposals Q01–Q04 and directed the assistant to continue. The table above records their original proposal stage. The named Member B review and the P5 contract review are pending. The [draft API](../api/README.md) and [replay ledger](../../checks/pa3-contract-review.md) record the resulting paths, ownership, clock transitions, request bounds and ordered examples. Approval of the draft and a contract-only commit in staging precede dependent work.

On 2026-11-30 the requester approved the P5 draft and directed the assistant to continue. Named Member B approval and the contract-only staging commit remain pending.

## P6 plan review

The [implementation plan](../../specs/_crosscutting/pa3-a/plan.md) and [quickstart](../../specs/_crosscutting/pa3-a/quickstart.md) link the 12 module plans to the contract, B compatibility, evidence gates and one-session walkthrough. The plans are ready for technical review. Provider and consumer work requires the reviewed contract in staging.

On 2026-11-30 the project requester approved the P6 plan and directed the assistant to continue. [P7 execution tasks](../../specs/_crosscutting/pa3-a/tasks.md), [traceability](../../specs/_crosscutting/pa3-a/traceability.md) and the [rubric targets](../../specs/_crosscutting/pa3-a/rubric-matrix.md) are ready for review. P8 independent audit and the contract checkpoint remain prerequisites for implementation.

## P8 audit and P9 entry

On 2026-11-30 the project requester approved P7 and asked to continue through P9. P8 identified blockers in the contract checkpoint, replay CI order and constitution-aligned testing stack. Remote staging is still the green B baseline at `5e9ae28`. The A draft needs corrections, a fresh review, named A/B approval and a contract-only staging SHA before P9 starts. [Audit findings](../../checks/pa3-a-spec-audit.md) · [Readiness checklist](../../specs/_crosscutting/pa3-a/checklists/p8-readiness.md)

## P8 remediation draft — 2026-11-30

Requester authorized audit/checklist corrections in this conversation. Corrections select constitution-compliant component tooling, staged harness/contract gates, one active submission campaign, guarded clock advancement, applicable-date reads and distinct applicant totals. See shared plan and canonical API draft. These edits do not supply named B review, installed dependencies, instructor clarification, staging merge or passing tests. Previous requester approvals remain recorded; outstanding evidence is in `checks/pa3-a-spec-audit.md`.

### 2026-11-30 — Owner authorization for the integrated feature branch

The requester directed Codex to create a branch from the current Member A
HEAD, continue implementation without waiting for Member B review, adapt
Member B code where integration required it, and commit each feature.
The requester also authorized the final push and a pull request. Local
implementation follows the existing contract and HashRouter direction.
The PR targets staging for CI. This records the requester's decision and
does not attribute approval to Member B.
