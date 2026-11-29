# Tasks: M01 — API Transport

B implements; A reviews. Dependencies: A: M00 route guards and M02 token context; all resource contracts → every client module.

- [ ] T01 Review the [acceptance scenarios](spec.md) with A; settle the open decision and link the reviewed contract or internal DTO.
- [ ] T02 RED: in `client/tests/api-transport.test.*`, verify that an invalid URL never reaches fetch, a JSON 400 retains `fields`, and a protected PDF response stays binary. Run and record the intended failures before writing transport code.
- [ ] T03 GREEN: implement the contract-backed behavior in `client/src/lib/api/`; replay the original tests, including Bearer auth, multipart boundaries, cancellation and 401 handoff. Leave calling screens to their own module PRs.
- [ ] T04 Integrate with the named consumers; complete [release checks](checklists/requirements.md). Record actual files, RED/GREEN commits, PR, peer review and evidence here.

Evidence: pending implementation.
