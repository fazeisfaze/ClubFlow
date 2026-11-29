# M09 — Room Catalogue

B implements; A reviews. Dependencies: M08 date/window; selected room IDs feed M16–M18.

- [ ] T01 Review the [acceptance scenarios](spec.md) with A; settle the open decision and link the reviewed contract or internal DTO.
- [ ] T02 RED: reproduce the negative scenario for room-catalogue before implementation; record test path, command, failure and commit.
- [x] T03 Implement the room selector (`64bd7ba`) and show a room-specific unassigned reason (`d91d9e0`). Generation and empty-mode checks cover the selection and catalogue.
- [ ] T04 Integrate with the named consumers; complete [release checks](checklists/requirements.md). Record actual files, RED/GREEN commits, PR, peer review and evidence here.

Local evidence: the [generation browser check](../../checks/pa3-member-b.md) removes C102, reloads, and verifies the new draft does not use it. Empty mode handles an empty catalogue.
