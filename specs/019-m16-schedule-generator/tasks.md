# M16 — Schedule Generator

B implements; A reviews. Dependencies: A: M15 shortlisted application IDs; M07–M09 qualifications/slots/rooms; produces rows for M17–M19.

- [ ] T01 Review the [acceptance scenarios](spec.md) with A; settle the open decision and link the reviewed contract or internal DTO.
- [ ] T02 RED: reproduce the negative scenario for schedule-generator before implementation; record test path, command, failure and commit.
- [ ] T03 GREEN: implement the contract-backed behavior at `Executive schedule / Generate Draft`; demonstrate the positive case and rerun the negative case with the original assertion.
- [ ] T04 Integrate with the named consumers; complete [release checks](checklists/requirements.md). Record actual files, RED/GREEN commits, PR, peer review and evidence here.

Local evidence: the [generation browser check](../../checks/pa3-member-b.md) rejects an inverted window, preserves the invalid input, then generates five rows and excludes A06.
