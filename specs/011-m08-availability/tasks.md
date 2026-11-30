# M08 — Availability

B implements; A reviews. Dependencies: M07 interviewer IDs; club slots feed A's M10 and B's M16–M19.

- [ ] T01 Review the [acceptance scenarios](spec.md) with A; settle the open decision and link the reviewed contract or internal DTO.
- [ ] T02 RED: reproduce the negative scenario for availability before implementation; record test path, command, failure and commit.
- [x] T03 Implement the Executive slot and duration controls (`64bd7ba`). The [acceptance record](../../checks/pa3-member-b.md) distinguishes the stale-draft and offset-slot checks from the pending applicant handoff.
- [ ] T04 Integrate with the named consumers; complete [release checks](checklists/requirements.md). Record actual files, RED/GREEN commits, PR, peer review and evidence here.

Local evidence: the setup form saves the interview date, allowed duration and slot assignments through the mock. The [browser checks](../../checks/pa3-member-b.md) verify a changed setup marks the current draft stale.
