# M16 — Schedule Generator

B implements; A reviews. Dependencies: A: M15 shortlisted application IDs; M07–M09 qualifications/slots/rooms; produces rows for M17–M19.

- [ ] T01 Review the [acceptance scenarios](spec.md) with A; settle the open decision and link the reviewed contract or internal DTO.
- [x] T02 RED: `verify/red/pa3-generation-slots.txt` shows `tests/pa3-mock.test.mjs` failing on the missed 09:10 slot at `f3dbb3e`.
- [x] T03 GREEN: `bb0ab6a` adds Generate Draft; `d91d9e0` passes the same offset-slot test and supplies a reason when no room is selected.
- [ ] T04 Integrate with the named consumers; complete [release checks](checklists/requirements.md). Record actual files, RED/GREEN commits, PR, peer review and evidence here.

Local evidence: the [generation browser check](../../checks/pa3-member-b.md) rejects an inverted window, preserves the invalid input, then generates five rows and excludes A06.
