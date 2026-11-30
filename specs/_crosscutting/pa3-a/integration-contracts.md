# PA3 integration contract review inputs

**Status** P4 review draft · **Date** 2026-11-30

This records reuse, gaps and acceptance scenarios for contract review. Existing HTTP definitions live in [docs/api](../../../docs/api/README.md). Proposed operations here have no assigned route, request schema or response schema until P5.

## Existing seams and proposed additions

| Boundary | Committed seam | Member A need and compatibility constraint |
| --- | --- | --- |
| Sign-in and routing | [Demo login](../../../docs/api/01-auth.md) and [M01 transport](../../004-m01-api-transport/spec.md) | One shared token/session owner. Retain role names, same-session Retry and Bearer on every signed-in request, including public reads. Use known route and role matching for return navigation. No separate login operation proposed. |
| Executive editor / public | [Published campaign](../../../docs/api/02-campaigns.md) | Add Executive draft read/save and publication coverage in P5, preferably one nested campaign write model. Agree public selection for a new campaign and preserve current public keys. Preview before publish is Executive-only. Q01's workflow milestones require explicit review before definition. |
| Setup / Apply | [Setup and slots](../../../docs/api/04-interview-setup.md) | Keep setup saves and slots read. Slot selection must belong to the requested campaign and Applicant-visible projection. Add application submit and its duplicate existing-ID feedback. Document exact field keys, file and word boundaries. |
| CV and Applicant dashboard | [CV read and interviews](../../../docs/api/08-interviews.md), [results](../../../docs/api/09-results.md), [notifications](../../../docs/api/10-notifications.md) | Use existing CV read for each application with its current access rules. Add an owned application list/confirmed assignment projection. Leave notification and interview fields compatible. |
| Review and screening | [Schedule and confirmation](../../../docs/api/07-schedules.md) | Add review list/statistics, detail, private note, screening and review CSV coverage. Preserve documented status/ownership, schedule CSV, revision mismatch behavior and confirmed lock. Exact A validation and filter/export semantics follow Q02/Q04 review. |
| Results and notices | [Results](../../../docs/api/09-results.md), [notifications](../../../docs/api/10-notifications.md) | Keep assessment prerequisite, reviewed expectedDecision and idempotent publish behavior. Use the publication as the basis for Applicant data, without exposing draft outcomes. |

No source or API contract was changed by this review. The known answer envelope and status codes remain defined by the current [contract index](../../../docs/api/README.md).

## Scenario matrix

| Start and actor | UI action and HTTP boundary | Result and visible projection | Invariant or expected refusal | Verification |
| --- | --- | --- | --- | --- |
| Visitor on public campaign, signed out | Apply, then login through existing auth | Application form retains intended campaign and position for Applicant | Wrong role lands on own home or sees denied route. Invalid or external return target is discarded. | A-M00-AC-002/003, A-M02-AC-002 |
| Executive, B already seeded | Draft, preview, publish via proposed campaign operations | New draft private, new public selection after successful publish | Missing or invalid indexed fields retain input and publication remains unchanged. Old B IDs remain addressable. | A-M03-AC-001/002, A-M04-AC-003, A-M05-AC-002 |
| Applicant, new active campaign with B setup | Select actual slots and submit both positions via proposed submission operation | Two own Submitted records with different IDs; Executive sees both in review | Reject same-position duplicate with existing ID, invalid file or statement, invalid slot and wrong role. No extra row or attachment. | A-M10-AC-001/002/003, A-M11-AC-001 |
| Executive and Applicant, application window over | Use agreed Q01 close milestone, then attempt a new application | Same campaign now declines further applications; old rows remain intact | Refused submission leaves values visible. Before closure, B confirmation refuses even if rows otherwise pass. | A-M03-AC-003, A-M10-AC-003, R7 |
| Executive, new applications plus a draft | List/filter/page, open A01, write note/decision and export via proposed A operations | Counts reflect reviewed scope, chosen row updates, all matching CSV rows in selected order | A02 stays independent. A stale search cannot overwrite latest results. No private note in non-Executive responses or CSV. | A-M13-AC-001/002, A-M14-AC-002/003, A-M15-AC-001, A-M24-AC-001 |
| Executive, working draft with reviewed revision | Change eligibility or setup, then submit old revision to B confirmation | Refreshed working snapshot and reason to regenerate or review | 409 with current schedule for revision mismatch. Refuse broken references and recheck real conflicts, unassigned rows and outstanding reviews. | A-M15-AC-002, A-INT-AC-005, R5–R7 and B replay |
| Executive and Applicant, draft ready for confirmation | Confirm through existing schedule seam, then reload Applicant list | Only after confirmation does the owned application show its own time and room | Campaign/setup/screening/schedule writes now refused. Applicant cannot open another owner's row. | A-M03-AC-003, A-M12-AC-001/002, A-M15-AC-003 |
| Interviewer, assigned confirmed interview | Open interview and PDF, then submit assessment after Q01 completion | Only assigned completed interview accepts its one assessment | Unrelated interview/CV denied as documented. Before completion or repeated assessment receives 409. | A-M11-AC-003 and B assessment test |
| Executive then Applicant, assessed interview | Save and publish via existing results seam | Owner sees published decision and notice for the selected ID | Expected decision mismatch changes nothing. Retry produces one notice. Another Applicant and an unpublished sibling see no outcome. | A-M12-AC-003 and B results test |
| Valid signed-in role, empty/error mock | Read, restart in normal and Retry | Useful empty states, zero counts and nested arrays. Same session recovers. | Restart resets data. Ignore stale prior requests and keep private data out of error payloads. | A-INT-FR-001/002 and B restart test |

## Replay constraints for P5

1. Start one fresh normal mock. Keep B's seed ID, fixture dates, application IDs, assignment IDs and initial schedule revision. The B public read example must run before any A example changes public selection.
2. Group new write examples under a separate, newly created campaign with unique IDs. Session login resources and B's per-ID setup examples remain usable. Any new setup prerequisite for A's submission needs to occur before its example in file/page order. Confirm exact order in the P5 replay ledger.
3. Review global resources after scoped writes. B `/interviews/mine` and `/notifications` can change if new examples confirm or publish. Leave the added campaign unconfirmed/unpublished at those stages unless the reviewed ledger accounts for new rows. A list examples can target new records without customizing the old B evidence.
4. Preserve B's conflict/refusal, repair, CSV, assessment and publication examples and ownership checks. Do not use a hidden reset between resources. If an A negative test needs a post-confirmation prerequisite that comes later in the example order, exercise that negative test in a targeted scenario or agree an explicit order change first.
5. Replay order, Q01 transitions, shared projections and any exception to existing contract semantics await joint approval. No new contract examples were run in P4.
