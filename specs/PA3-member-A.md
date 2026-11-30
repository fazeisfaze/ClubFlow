# ClubFlow PA3 — Member A requirements

**Status** Requester approved P3 scope on 30 November 2026 · Member B review and P4 decisions pending

Member A owns C2, C3 and C5–C7 plus cross-flow routing, session and the A/B CV and CSV handoffs. Member B's C1, C4 and C8–C11 are reused. C1 Apply → C2 → C5 and the path from screening through publication are joint integration work. The official PA3 rubric and final project brief are in the sibling `Final-Project-Document` folder with the updated master plan. [Baseline audit](../checks/pa3-a-baseline.md) · [B specifications](PA3-member-B.md) · [Decision register](../docs/decisions/PA3-A-integration-decisions.md)

## Main flow and handoffs

| Step | Actor | Owner and required handoff |
| --- | --- | --- |
| C1 · F1 | Visitor | B M06 supplies the public campaign. A M00/M02/M10 and B preserve the campaign and position through Apply and sign-in. |
| C2 · F2 | All demo roles | A M00/M02 owns routing, guards, session and role homes. B M01 supplies transport. |
| C3 · F3 | Executive | A M03–M05 owns draft, preview and publish. Published positions feed B M06/M07, and the same campaign links to B setup and A review. |
| C4 · F4 | Executive | B M07–M09 supplies position qualifications, available slots, rooms and duration. A M10 uses the club's slots. |
| C5 · F5 | Applicant | A M10–M11 submits one record per Applicant, campaign and position. New applications feed A review and B scheduling via shared state. |
| C6 · F6 | Applicant | A M12 reads owned records with B confirmed time/room and published results. |
| C7 · F7 | Executive | A M13–M15 and M24 supply review, private notes, screening and review CSV. Only shortlisted records feed B. |
| C8 · F8 | Executive | B M16–M18 generate, resolve, edit, save and export. M24 preserves the B CSV handoff. |
| C9 · F9 | Executive | B M19 confirms after the gates pass. A's campaign and screening writes honor the lock. A M12 reads the resulting assignments. |
| C10 · F10 | Interviewer | B M20–M21 supplies assignment-scoped interviews and assessment. M11 reuses the same CV read. |
| C11 · F11 | Executive → Applicant | B M22–M23 supplies decisions, publication and notices. A M12 displays published outcomes per application. |

## Module index

| Module | Requirements | Scope |
| --- | --- | --- |
| M00 · App shell and routing | [Spec](003-m00-app-shell-router/spec.md) · [Checklist](003-m00-app-shell-router/checklists/requirements.md) | C1–C11 · F1–F11 · S4 · rubric 1, 2, 6 |
| M02 · Sign-in and access | [Spec](005-m02-auth-access/spec.md) · [Checklist](005-m02-auth-access/checklists/requirements.md) | C2 · F2 · S4 · rubric 1, 2, 4 |
| M03 · Campaign lifecycle | [Spec](006-m03-campaign-lifecycle/spec.md) · [Checklist](006-m03-campaign-lifecycle/checklists/requirements.md) | C1, C3, C4, C7, C9 · F1, F3, F9 · R1, R7 · rubric 1, 3, 4, 5 |
| M04 · Campaign departments | [Spec](007-m04-departments/spec.md) · [Checklist](007-m04-departments/checklists/requirements.md) | C3 · F3 · R1, R7 · rubric 1, 4, 5 |
| M05 · Positions and quotas | [Spec](008-m05-positions-quotas/spec.md) · [Checklist](008-m05-positions-quotas/checklists/requirements.md) | C1, C3–C5 · F1, F3–F5 · R1, R7 · rubric 1, 4, 5 |
| M10 · Application submission | [Spec](013-m10-application-submission/spec.md) · [Checklist](013-m10-application-submission/checklists/requirements.md) | C1, C5, C6, C7, C8 · F1, F5 · R2, R3, R7 · S4, S5 scope · rubric 1, 3–5 |
| M11 · CV selection and access | [Spec](014-m11-cv-upload-access/spec.md) · [Checklist](014-m11-cv-upload-access/checklists/requirements.md) | C5, C7, C10 · F5, F7, F10 · R2 · S4, S5 scope · rubric 1, 4, 5 |
| M12 · My Applications | [Spec](015-m12-my-applications/spec.md) · [Checklist](015-m12-my-applications/checklists/requirements.md) | C6, C9, C11 · F6, F9, F11 · R7, R8 · S4 · rubric 1–3, 6 |
| M13 · Review list and statistics | [Spec](016-m13-review-list-statistics/spec.md) · [Checklist](016-m13-review-list-statistics/checklists/requirements.md) | C7, C8 · F7, F8 · R4 · S4 · rubric 1–6 |
| M14 · Review drawer and private notes | [Spec](017-m14-review-drawer-private-note/spec.md) · [Checklist](017-m14-review-drawer-private-note/checklists/requirements.md) | C7, C9 · F7 · R4, R7 · S4 · rubric 1, 4, 6 |
| M15 · Per-application screening decision | [Spec](018-m15-screening-decision/spec.md) · [Checklist](018-m15-screening-decision/checklists/requirements.md) | C7–C9 · F7–F9 · R4–R7 · S4 · rubric 1, 4, 5 |
| M24 · Application review CSV | [Spec](027-m24-csv-export/spec.md) · [Checklist](027-m24-csv-export/checklists/requirements.md) | C7, C8 · F7, F8 · S4 · rubric 1, 3, 5 |

## Shared requirements and acceptance

| ID | Requirement and observable acceptance |
| --- | --- |
| A-INT-FR-001 | Use reviewed API data through relative API requests. Given normal, slow, error and empty mock responses, each data screen MUST show the corresponding success, loading, actionable Retry or useful empty view. Restart into normal mode and Retry with a valid session without reloading or signing in. Empty nested arrays and counts MUST agree. Business fixtures and PA2 localStorage are excluded from active PA3 views. |
| A-INT-FR-002 | Keep authorization and ownership consistent across routes, API calls, exports and responses. Given an in-flight request and a role, owner or campaign switch, the old response MUST never populate the new context. Wrong-role requests and unrelated ownership reads reveal no private information. |
| A-INT-FR-003 | Every applicable main-flow form MUST label each input, validate contract boundaries before sending, associate server field errors including indexed rows with their inputs, retain values and prevent duplicate submissions. A refused write MUST preserve prior saved state. |
| A-INT-FR-004 | Every documented route MUST work by real app navigation, direct open, reload and Back at 360, 768 and 1280 px from the built app. Test semantic landmarks, sequential headings, one descriptive title and h1, visible focus, standalone tap targets of at least 44 px at 360 px, and no clipping or document-level sideways scrolling. Validate rendered HTML with zero errors. |
| A-INT-FR-005 | Given a fresh default grading mock, exercise C1–C11 on the same campaign through app navigation, using the agreed Q01 lifecycle. Track distinct application IDs through review, confirmed interviews and independent published outcomes. Preserve B's existing replay, revision, expectedDecision and notification idempotency checks. |
| A-INT-FR-006 | Use the reviewed contract as the sole HTTP authority. Document each A gap and get the relevant contract change reviewed before mock or consumer work. Reuse B routes and data projections. PA4 server, database, production credentials and file storage are outside PA3. |

### Final brief “Fix these” regressions

- **A-INT-AC-001** · Given C1/C3/C7/C8/C9 views for one campaign, when navigating between them, each displays its applicable dates from the same campaign: C1/C3 opening/closure, C7 opening/closure through the Executive campaign read, and C8/C9 configured interview date. No public interview-date projection is assumed. The interview is after application closure.
- **A-INT-AC-002** · Given campaign, review and schedule routes, when switching and reloading, each has its own descriptive title and heading. Review never inherits the campaign draft title.
- **A-INT-AC-003** · Given the open review drawer, when inspected at 360, 768 and 1280 px, users can read the list and the selected detail without clipping and reach both by keyboard.
- **A-INT-AC-004** · Given the B replay fixture, when reading the draft table, 2 Proposed + 2 Conflict + 1 Unassigned equals five rows. After filtering, editing or confirmation, every displayed total matches its represented records.
- **A-INT-AC-005** · Given A01 and A02 with a real overlap, when opening the draft, both name the overlapping record. Check applicant, interviewer and room overlaps separately, plus a boundary where one slot ends as another starts.
- **A-INT-AC-006** · Given demo roles and shared fixtures, when comparing applicant and interviewer identities, the sets are disjoint. Student A stays the same person on A01 and A02.
- **A-INT-AC-007** · Given any main-flow route, when inspecting rendered copy, no claim of verified students, credentials or attachments appears.
- **A-INT-AC-008** · Given any main-flow route, when inspecting the footer, the prohibited template copyright, Privacy Policy, Terms of Service and Support Center are absent.

## Decisions to carry into P4

| ID | Question and proposed boundary |
| --- | --- |
| Q01 · D02 | How does the default grading session reach closure and completed interviews while retaining new submissions and the existing B replay? Preserve one canonical timeline. Record the user-visible transition, actor and replay setup. A hidden clock control, custom profile or restart cannot be the sole way through C1–C11. |
| Q02 · D04 | Which edits to referenced departments, positions, setup or screening eligibility are refused, and which make the draft stale? Define preservation of references, revision changes, regeneration and confirmed write locks jointly with B. |
| Q03 · D05 | Agree the fixed student-information fields, multipart field names, allowed file indicators, exact 5 MB byte threshold, 300-word counting rule and the mock attachment response. |
| Q04 · D05 | Agree query fields, sort and ties, count scope, pagination, export scope and CSV columns. The current proposal keeps private notes out of CSV. |

The P4 proposals are in [research](_crosscutting/pa3-a/research.md), the [shared data model](_crosscutting/pa3-a/data-model.md) and the [integration contract review inputs](_crosscutting/pa3-a/integration-contracts.md). The requester approved these proposals for drafting P5. See the [draft API index](../docs/api/README.md) and [replay ledger](../checks/pa3-contract-review.md) for the pending joint contract review. For a module-specific Spec Kit command, select that module's directory explicitly with `SPECIFY_FEATURE_DIRECTORY`.

P6 uses a [shared implementation plan](_crosscutting/pa3-a/plan.md) and [quickstart](_crosscutting/pa3-a/quickstart.md). Each module's `plan.md` and `tasks.md` sit beside its specification. P7 includes [shared tasks](_crosscutting/pa3-a/tasks.md), [traceability](_crosscutting/pa3-a/traceability.md) and [rubric targets](_crosscutting/pa3-a/rubric-matrix.md). Independent review and the contract-only staging commit precede implementation.
