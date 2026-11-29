# M23 — Notifications

B implements; A reviews. Dependencies: M22 publication → A: M12 application detail; M02 supplies recipient.

- [ ] T01 Review the [acceptance scenarios](spec.md) with A; settle the open decision and link the reviewed contract or internal DTO.
- [ ] T02 RED: reproduce the negative scenario for notifications before implementation; record test path, command, failure and commit.
- [ ] T03 GREEN: implement the contract-backed behavior at `Applicant notifications / link to the matching application`; demonstrate the positive case and rerun the negative case with the original assertion.
- [ ] T04 Integrate with the named consumers; complete [release checks](checklists/requirements.md). Record actual files, RED/GREEN commits, PR, peer review and evidence here.

Local evidence: [normal browser and HTTP checks](../../checks/pa3-member-b.md) confirm notice ownership, application link and idempotent publication.
