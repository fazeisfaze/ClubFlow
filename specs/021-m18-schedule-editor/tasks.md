# M18 — Schedule Editor

B implements; A reviews. Dependencies: M16–M17 checked rows; A: M24 provides shared CSV behavior; M19 reads saved draft.

- [ ] T01 Review the [acceptance scenarios](spec.md) with A; settle the open decision and link the reviewed contract or internal DTO.
- [ ] T02 RED: reproduce the negative scenario for schedule-editor before implementation; record test path, command, failure and commit.
- [ ] T03 GREEN: implement the contract-backed behavior at `Executive schedule / Edit, Resolve, Assign Slot, Save Changes, Export`; demonstrate the positive case and rerun the negative case with the original assertion.
- [ ] T04 Integrate with the named consumers; complete [release checks](checklists/requirements.md). Record actual files, RED/GREEN commits, PR, peer review and evidence here.

Local evidence: the [normal browser check](../../checks/pa3-member-b.md) repairs A02/A04, saves the draft and downloads a CSV.
