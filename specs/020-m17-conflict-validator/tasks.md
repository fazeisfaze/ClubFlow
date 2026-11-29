# M17 — Conflict Validator

B implements; A reviews. Dependencies: M16/M18 draft rows plus M07–M09 and applicant availability; M19 consumes blockers.

- [ ] T01 Review the [acceptance scenarios](spec.md) with A; settle the open decision and link the reviewed contract or internal DTO.
- [ ] T02 RED: reproduce the negative scenario for conflict-validator before implementation; record test path, command, failure and commit.
- [x] T03 Show validated draft states and counterpart IDs (`bb0ab6a`). The normal browser check and HTTP replay assert the A01/A02 conflict.
- [ ] T04 Integrate with the named consumers; complete [release checks](checklists/requirements.md). Record actual files, RED/GREEN commits, PR, peer review and evidence here.

Local evidence: initial schedule conflict appears for A01 and A02 in the [normal browser and HTTP checks](../../checks/pa3-member-b.md). The existing scheduling domain tests cover interviewer and room overlap and adjacent intervals.
