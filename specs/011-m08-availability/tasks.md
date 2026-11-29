# M08 — Availability

B implements; A reviews. Dependencies: M07 interviewer IDs; club slots feed A's M10 and B's M16–M19.

- [ ] T01 Review the [acceptance scenarios](spec.md) with A; settle the open decision and link the reviewed contract or internal DTO.
- [ ] T02 RED: reproduce the negative scenario for availability before implementation; record test path, command, failure and commit.
- [ ] T03 GREEN: implement the contract-backed behavior at `Executive interview setup / slot and duration fields`; demonstrate the positive case and rerun the negative case with the original assertion.
- [ ] T04 Integrate with the named consumers; complete [release checks](checklists/requirements.md). Record actual files, RED/GREEN commits, PR, peer review and evidence here.

Local evidence: the setup form saves the interview date, allowed duration and slot assignments through the mock. The [browser checks](../../checks/pa3-member-b.md) verify a changed setup marks the current draft stale.
