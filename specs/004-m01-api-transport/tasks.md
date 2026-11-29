# Tasks: M01 — API Transport

B implements; A reviews. Dependencies: A: M00 route guards and M02 token context; all resource contracts → every client module.

- [ ] T01 Review the [acceptance scenarios](spec.md) with A; settle the open decision and link the reviewed contract or internal DTO.
- [x] T02 RED: `tests/api-transport.test.mjs` initially reported seven failed assertions because the request transport did not exist (`2dc4fcc`). The tests live under the existing root runner until the PA3 migration.
- [x] T03 GREEN: implement the shared transport in `client/src/lib/api/request.mjs`; all seven tests pass, including Bearer auth, multipart, structured HTTP errors, binary downloads and signal forwarding. The transport reports HTTP status to the caller; M02 owns the 401 session transition.
- [ ] T04 Integrate with the named consumers; complete [release checks](checklists/requirements.md). Record actual files, RED/GREEN commits, PR, peer review and evidence here.

Evidence: `npm test` (32 passed), `npm run lint`, `npm run build` (existing root app), `npm run format:check` (existing configured targets), and six sampled property checks in `verify/ledger.tsv`. Each property test caught a seeded defect in an isolated copy. Browser and real mock integration remain pending.
