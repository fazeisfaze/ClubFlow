# M19 — Schedule Confirmation

B implements; A reviews. Dependencies: M17 evaluated rows, M18 saved draft, A: M03 campaign closure/M15 completed screening → M12 and M20 personal schedules.

- [ ] T01 Review the [acceptance scenarios](spec.md) with A; settle the open decision and link the reviewed contract or internal DTO.
- [ ] T02 RED: reproduce the negative scenario for schedule-confirmation before implementation; record test path, command, failure and commit.
- [ ] T03 GREEN: implement the contract-backed behavior at `Executive schedule / Approve & Confirm Schedule summary`; demonstrate the positive case and rerun the negative case with the original assertion.
- [ ] T04 Integrate with the named consumers; complete [release checks](checklists/requirements.md). Record actual files, RED/GREEN commits, PR, peer review and evidence here.

Local evidence: the [normal browser and HTTP checks](../../checks/pa3-member-b.md) exercise refused confirmation, successful repair and confirmation, and blocked subsequent draft writes. Campaign/screening writes and Applicant interview times remain Member A handoffs.
