# M07 — Interviewer Assignment

B implements; A reviews. Dependencies: A: M05 position IDs; M08 shares the setup form; M16 and M18 consume qualifications.

- [ ] T01 Review the [acceptance scenarios](spec.md) with A; settle the open decision and link the reviewed contract or internal DTO.
- [ ] T02 RED: reproduce the negative scenario for interviewer-assignment before implementation; record test path, command, failure and commit.
- [x] T03 Implement the Executive interviewer-position controls (`64bd7ba`). The generation browser check verifies the saved mapping after reload.
- [ ] T04 Integrate with the named consumers; complete [release checks](checklists/requirements.md). Record actual files, RED/GREEN commits, PR, peer review and evidence here.

Local evidence: `PA3_CHECK=generate node scripts/check-pa3.mjs` changes Thu Linh's position mapping and verifies it after reload; the mock validates position IDs. See [checks](../../checks/pa3-member-b.md).
