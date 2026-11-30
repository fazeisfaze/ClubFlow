# PA3 shared in-memory data model

**Status** Proposed model for A/B review · **Date** 2026-11-30

Relationships below describe the in-memory domain and projections. Existing named fields are based on the linked contract or baseline. New associations and storage groupings are proposals. [HTTP authority](../../../docs/api/README.md) · [Decision inputs](research.md)

## Entities and ownership

| Entity | Identity and relationships | Visibility and invariants |
| --- | --- | --- |
| Demo account | Existing user `id` and `role`, with mock `resourceId` for Applicant or Interviewer | Token resolves the role and actor. Client uses the contract's `user` and never selects an actor by entering an owner ID. Demo session state stays in its tab. |
| Campaign | Existing `id`, `opensAt`, `closesAt`, departments and positions. Proposed registry keyed by campaign ID with one discoverable campaign selection. | Draft is Executive-only. A published closed campaign can stay readable. One shared mock date determines whether submissions are accepted. Campaign IDs and published dates are stable. |
| Department and position | Existing nesting under `departments[].positions[]`. Each belongs to one campaign. | A qualifying position keeps its ID through permitted edits. Protect references from applications, interviewer setup and working schedules. |
| Interview setup | Existing per-campaign date, duration, slots, room IDs and interviewer mappings. | Executive gets the full setup. Applicant slot projection exposes only club slots for eligible published context. Selected slots and legacy seeded windows remain valid or the proposed change is refused. |
| Application | Existing application ID, owner/position references, status, statement, CV and availability. Proposed explicit campaign association and uniqueness over campaign, owner and position. | An accepted submit creates exactly one row and CV reference. Screening updates only that record. Unrelated users receive no data. Seed A01 and A02 remain distinct and new IDs cannot collide. |
| Screening note | Existing `note` on the fixture application. | Executive only. No leakage through nested responses, errors, exports or other role screens. A failed write leaves the old value intact. |
| Schedule and assignment | Existing `campaignId`, `revision`, `stale`, schedule status and `assignments` with `applicationId`. | Only shortlisted applications can be assigned. Draft edits are Executive-only. Use reviewed revision and recheck all blockers before confirming. Once confirmed, configuration, screening and schedule remain locked. |
| Assessment | Existing association through `assignmentId` and `applicationId`. | Exactly one accepted assessment for the assigned Interviewer after completion. Wrong role, early and repeated writes leave prior state intact. |
| Result and notice | Existing `applicationId`, result decision and `publishedAt`. Notification identifies the application and position. | Executive can save an eligible assessed outcome. Publication compares `expectedDecision`. Applicant sees only the owned published outcome and one matching notice. |

## Requirement-to-state transitions

```mermaid
flowchart LR
  Draft["Draft · A-M03-FR-001"] -->|"Publish valid campaign · A-M03-FR-002"| Open["Published and accepting"]
  Open -->|"Apply · A-M10-FR-001"| Submitted["Application · Submitted"]
  Open -->|"Agreed closure milestone · Q01"| Closed["Published and closed"]
  Submitted -->|"Screen selected application · A-M15-FR-001"| Screened["Shortlisted or Rejected"]
  Screened -->|"Shortlisted only · A-M15-FR-002"| Schedule["Draft schedule"]
  Closed -->|"Required gate · R7"| Confirmed["Confirmed and locked"]
  Schedule -->|"Current revision, all reviewed, no blockers"| Confirmed
  Confirmed -->|"Agreed completed interview milestone · Q01"| Assessment["Assigned assessment"]
  Assessment -->|"Record decision"| Result["Unpublished result"]
  Result -->|"Publish reviewed decision"| Notice["Owned published result and one notice"]
  Confirmed -->|"A-M12-FR-002"| Dashboard["Applicant's own row"]
  Notice -->|"A-M12-FR-003"| Dashboard
```

Closure is an acceptance predicate over the current date and campaign dates. No additional persisted state value is prescribed here. Historical reads and existing-record operations validate ownership and the requested campaign even when no longer selected publicly. New submissions additionally require the discoverable campaign.

## Invalidation and snapshots

- **Proposed dependency rules.** Real changes to schedule dates, duration, slots, rooms, interviewer qualifications, application availability or shortlist membership invalidate the corresponding working draft. A newly Submitted application changes the all-reviewed gate immediately. Recompute that gate even when the schedule revision stays unchanged. Text and note edits and equivalent saves can leave the scheduling snapshot as-is. Document explicit field and dependency rules before implementation.
- **Stable references.** Refuse removal or reparenting that would orphan an application, setup mapping or assignment. Reject slot changes that invalidate captured availability. Check existing seeded ranges and new selected slot IDs when comparing setup revisions.
- **Confirmation and writes.** A stale draft cannot be confirmed or reused as current. Preserve the reviewed revision guard and B's current response for a mismatch. A confirmed schedule never becomes stale through a write. Reject locked campaign, setup, application/screening and schedule writes. Assessments and results follow their own post-confirmation gates.
- **Authoritative projections.** My Applications derives relevant status, confirmed time/room and published result from shared state at read time. Review display refreshes from the mutation response or a fresh read. Cancel or ignore an older response when campaign, search, account or role changes.

## P8 refinements

The discoverable campaign is the only target for new submissions. Publishing another campaign requires the prior selected window to have ended. A completion milestone cannot advance past another active campaign deadline. Review summary includes uniqueApplicants, counting distinct authenticated owners across the campaign before filters/pages without exposing their IDs; total continues to count applications. These contract draft changes require named B review before implementation.
