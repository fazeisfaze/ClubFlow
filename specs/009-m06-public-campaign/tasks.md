# M06 — Public Campaign

B implements; A reviews. Dependencies: A: M03–M05 campaign/position data and M02/M10 sign-in/application destination.

- [ ] T01 Review the [acceptance scenarios](spec.md) with A; settle the open decision and link the reviewed contract or internal DTO.
- [ ] T02 RED: reproduce the negative scenario for public-campaign before implementation; record test path, command, failure and commit.
- [ ] T03 GREEN: implement the contract-backed behavior at `Public campaign detail → Apply link`; demonstrate the positive case and rerun the negative case with the original assertion.
- [ ] T04 Integrate with the named consumers; complete [release checks](checklists/requirements.md). Record actual files, RED/GREEN commits, PR, peer review and evidence here.

Local evidence: browser check `scripts/check-public-campaign.mjs` failed on the missing public heading before implementation (`816afc0`). It passed on the built route at all three widths, including API-rendered values, visitor-only chrome, loading, Retry and an empty department list. The Nu HTML Checker reported zero errors on the corresponding rendered files. The tested Apply URL preserves the position; Member A's actual sign-in and application screens are still pending.
