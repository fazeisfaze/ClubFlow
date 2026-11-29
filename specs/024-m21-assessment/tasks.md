# M21 — Assessment

B implements; A reviews. Dependencies: M19 confirmation, M20 assignment identity → M22 Executive review.

- [ ] T01 Review the [acceptance scenarios](spec.md) with A; settle the open decision and link the reviewed contract or internal DTO.
- [x] T02 RED: `node scripts/check-pa3.mjs` at `f3dbb3e` timed out waiting for A01's assessed badge after a successful submission.
- [x] T03 GREEN: `d2fbc67` adds assessment; `d91d9e0` refreshes the assigned list and passes the badge assertion.
- [ ] T04 Integrate with the named consumers; complete [release checks](checklists/requirements.md). Record actual files, RED/GREEN commits, PR, peer review and evidence here.

Local evidence: [normal browser and HTTP checks](../../checks/pa3-member-b.md) submit feedback and reject a repeat or unrelated-interviewer submission.
