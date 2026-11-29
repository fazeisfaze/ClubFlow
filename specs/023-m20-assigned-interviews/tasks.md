# M20 — Assigned Interviews

B implements; A reviews. Dependencies: M19 confirmed assignments; A: M02 caller identity, M11 protected CV access → M21.

- [ ] T01 Review the [acceptance scenarios](spec.md) with A; settle the open decision and link the reviewed contract or internal DTO.
- [ ] T02 RED: reproduce the negative scenario for assigned-interviews before implementation; record test path, command, failure and commit.
- [ ] T03 GREEN: implement the contract-backed behavior at `Interviewer home / assigned interviews and linked CV`; demonstrate the positive case and rerun the negative case with the original assertion.
- [ ] T04 Integrate with the named consumers; complete [release checks](checklists/requirements.md). Record actual files, RED/GREEN commits, PR, peer review and evidence here.

Local evidence: [normal browser and HTTP checks](../../checks/pa3-member-b.md) list and open assigned interviews and download the authorized CV. An unrelated interviewer gets no A01 detail.
