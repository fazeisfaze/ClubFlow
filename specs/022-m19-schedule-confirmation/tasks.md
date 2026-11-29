# M19 — Schedule Confirmation

B implements; A reviews. Dependencies: M17 evaluated rows, M18 saved draft, A: M03 campaign closure/M15 completed screening → M12 and M20 personal schedules.

- [ ] T01 Review the [acceptance scenarios](spec.md) with A; settle the open decision and link the reviewed contract or internal DTO.
- [x] T02 RED: `tests/pa3-mock.test.mjs` at `f3dbb3e` reproduced accidental confirmation of an unseen room edit.
- [x] T03 GREEN: `d91d9e0` rejects the old revision and displays the new draft. The normal browser and scoped HTTP runs verify the refusal and subsequent confirmation.
- [ ] T04 Integrate with the named consumers; complete [release checks](checklists/requirements.md). Record actual files, RED/GREEN commits, PR, peer review and evidence here.

Local evidence: the [normal browser and HTTP checks](../../checks/pa3-member-b.md) exercise refused confirmation, successful repair and confirmation, and blocked subsequent draft writes. Campaign/screening writes and Applicant interview times remain Member A handoffs.
