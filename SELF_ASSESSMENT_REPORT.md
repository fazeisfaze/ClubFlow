# Self-assessment — PA5 Harness and AI Dossier

- 24121705 — Huynh Thanh Phuc
- 24127120 — Nguyen Diep Than

**Provisional claim** 69 / 100. Member A draft, 7 December 2026.

| Criterion | Maximum | Draft claim | Evidence |
| --- | ---: | ---: | --- |
| 1. Rules file and evolution | 15 | 11 | The current [rules](AGENTS.md) explain the stack, gate commands and restrictions. The [timeline](HARNESS.md#4-rules-file-timeline) traces the relative API/contract-first rule and the routing checks to recorded decisions and log entries. The PA5 rules edit awaits peer review. |
| 2. Gates that run and can fail | 25 | 17 | Format, lint and tests ran on the development checkout. The [gate inventory](HARNESS.md#2-the-gates) records the hosted runner failure, correction and green run. The multi-milestone capture is available. Final-checkout evidence and historical red examples for several commands remain open. |
| 3. Self-review | 25 | 23 | Three documented incidents span PA2 and PA3, have fix SHAs and include automated detectors. The PA2 correction commit combines assertions and implementation. [Incident records](HARNESS.md#5-self-review) |
| 4. AI log for the whole project | 20 | 10 | The [root log](AI-LOG.md) covers both members and PA2–PA5. The local group-project PA3 package matches the log prefix. The PA2 package contains four historical wording or reference differences, and the PA4 package is unavailable. [Archive comparison](checks/pa5-member-a.md#archive-and-release-follow-up) |
| 5. Human gates | 10 | 6 | The [human gates](HARNESS.md#6-human-gates) identify who must approve consequential work and link documented decisions and the PA3 implementation deferral. Some named confirmations and repository settings remain unverified. |
| 6. Harness commit history | 5 | 2 | The [rules timeline](HARNESS.md#4-rules-file-timeline) records the PA2 history split. CI and evidence sometimes share a commit. |
| **Total** | **100** | **69** | 11 + 17 + 23 + 10 + 6 + 2 |

## What we did not manage

The team still needs the PA4 hand-in log and an all-gate run from a fresh checkout of the integrated release. Verified red examples remain missing for some gate commands. The PA3 assessment is preserved as a snapshot with its original repository-root link targets. [PA3 snapshot](checks/pa3-self-assessment.md) · [PA5 checks](checks/pa5-member-a.md)
