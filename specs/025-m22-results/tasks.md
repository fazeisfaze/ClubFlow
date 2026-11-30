# M22 — Results

B implements; A reviews. Dependencies: M21 assessment; ownership from A: M12; publication supplies M23 and C6.

- [ ] T01 Review the [acceptance scenarios](spec.md) with A; settle the open decision and link the reviewed contract or internal DTO.
- [x] T02 RED: the `f3dbb3e` scoped HTTP regression exposed publication of FAIL from a view still showing PASS, once its earlier schedule assertion passed.
- [x] T03 GREEN: `934d9d6` adds per-application decisions; `d91d9e0` refuses stale publication in the scoped HTTP and browser checks.
- [ ] T04 Integrate with the named consumers; complete [release checks](checklists/requirements.md). Record actual files, RED/GREEN commits, PR, peer review and evidence here.

Local evidence: the [normal browser check](../../checks/pa3-member-b.md) records PASS and FAIL separately, publishes A01, and verifies A02 is still unpublished. The Applicant dashboard remains a Member A handoff.
