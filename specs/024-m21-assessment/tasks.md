# M21 — Assessment

B implements; A reviews. Dependencies: M19 confirmation, M20 assignment identity → M22 Executive review.

- [ ] T01 Review the [acceptance scenarios](spec.md) with A; settle the open decision and link the reviewed contract or internal DTO.
- [ ] T02 RED: reproduce the negative scenario for assessment before implementation; record test path, command, failure and commit.
- [ ] T03 GREEN: implement the contract-backed behavior at `Assigned interview detail / assessment form`; demonstrate the positive case and rerun the negative case with the original assertion.
- [ ] T04 Integrate with the named consumers; complete [release checks](checklists/requirements.md). Record actual files, RED/GREEN commits, PR, peer review and evidence here.

Local evidence: [normal browser and HTTP checks](../../checks/pa3-member-b.md) submit feedback and reject a repeat or unrelated-interviewer submission.
