# Self-assessment — PA#5 Harness and AI dossier, CSC13008 ClubFlow

Submitted by:
- 24121705 — Huynh Thanh Phuc
- 24127120 — Nguyen Diep Than

**Total we claim: 93 / 100**

| Criterion | Max | We claim | Evidence |
| --- | ---: | ---: | --- |
| 1. The rules file and how it changed | 15 | 14 | [AGENTS.md](AGENTS.md) is readable in under two minutes, covers the full React/Vite/Tailwind + Go/Chi/pgx/PostgreSQL 17 stack, exact gate commands matching [HARNESS.md](HARNESS.md) and [.github/workflows/ci.yml](.github/workflows/ci.yml), and a product-specific `## Never` list. `git log --follow -p -- AGENTS.md` shows 8 commits across PA#2–PA#5 (`980f2bb`, `ac148f3`, `166eb9e`, `50607ed`, `9c11715`, `ef41df6`, `ab8af4d`, `7a201c7`), with `Never` rules tracing directly to Incidents 2, 3, and 4 in [HARNESS.md](HARNESS.md) Section 4 & 5. Deducted 1 point because PA#4 backend rules and the explicit `Never` section were consolidated during PA#5 rather than immediately after `c44d869`. |
| 2. Gates that run and can fail | 25 | 23 | Formatter (`npm run format:check`, `gofmt`), linter (`npm run lint`, `go vet`), tests (`PA3_FULL_REPLAY=1 npm test`, `npm run test:client`, `go test -race`, `go test -race -tags integration`), build (`npm run build`, `go build`), and automation (`actionlint`, `bash -n`) all pass 12/12 in a fresh clone with disposable PostgreSQL 17 in [checks/gates-final.txt](checks/gates-final.txt) and run identically in [.github/workflows/ci.yml](.github/workflows/ci.yml). [checks/ci-runs.png](checks/ci-runs.png) and [checks/ci-runs-red-green.png](checks/ci-runs-red-green.png) show PA#3–PA#5 Actions runs including red runs (`#1`/`46247628456`, `#40`/`47497353779`, `#41`, `#16`, `#15`) followed by green fixes (`46247722787`, `#42`/`47497642257`, `#43`, `#17`). Member A's local evidence is also recorded in [checks/pa5-member-a.md](checks/pa5-member-a.md). Deducted 2 points because `npm run test:browser` requires Chromium installation locally (verified in hosted CI `#42`/`#43`) and Prettier/`gofmt`/`actionlint` only failed in local/planted checks rather than organic hosted CI runs. |
| 3. Self-review: what the harness caught | 25 | 24 | [HARNESS.md](HARNESS.md) Section 5 documents 6 concrete incidents across PA#2, PA#3, and PA#4, including 2 caught by automated GitHub Actions CI (`46247628456` → `4883f73`; `47497353779` → `c44d869`), 2 caught by peer/independent review + automated HTTP regressions (`f3dbb3e` → `d91d9e0`; `d529513`), 1 caught by independent review + integration tests (`29e62ee`), and 1 PA#2 accessibility check (`6d089fa`). Every cited commit exists and matches its diff, with rules recorded in `ef41df6`. |
| 4. `AI-LOG.md` for the whole project | 20 | 18 | [AI-LOG.md](AI-LOG.md) spans PA#2, PA#3, PA#4, and PA#5 in chronological order with concrete `Changed`, `Rejected`, and `Tool: none` entries across both teammates. All PA#2–PA#4 entries were preserved verbatim (`git diff c44d869 -- AI-LOG.md` is purely append-only). Deducted 2 points because some early PA#2/PA#3 entries have shorter verbatim prompt excerpts. |
| 5. Human gates | 10 | 10 | [HARNESS.md](HARNESS.md) Section 6 documents every irreversible action (merging/pushing to `main`/`staging`, DB resets/migrations, confirming read-only schedules, publishing results, CV/secret hygiene), who ran each, and where it is recorded. Non-delegated governance/release work is recorded under `Tool: none` in [AI-LOG.md](AI-LOG.md) (`b1c5e72`). Zero `.env` files or live secrets exist in git history; [.env.example](.env.example) (`8b6ba12`) lists all variables without values. |
| 6. Commit history of the harness | 5 | 4 | Harness changes have dedicated commits across milestones (`be39fbc`, `4883f73`, `2089d13`, `ef41df6`, `8b6ba12`, `42f4db2`, `888e8c7`, `b1c5e72`, `7a201c7`, `5515499`, plus separate checks and self-assessment commits). Deducted 1 point because a few PA#3/PA#4 harness updates (`9c11715`, `b38668a`) were combined with milestone documentation commits. |
| **Total** | **100** | **93** | 14 + 23 + 24 + 18 + 10 + 4 = 93. |

## What we did not manage

- We did not run `npm run test:browser` or the three PA#3 Playwright browser walkthrough scripts inside the local `checks/gates-final.txt` capture because no local Chromium binary was preinstalled in the Linux environment; those gates are verified in hosted GitHub Actions (`CI #42` / `#43`, `React and Tailwind` job on `ubuntu-24.04`, shown in `checks/ci-runs.png`), and `HARNESS.md` Section 3 notes the `npx --no-install playwright install chromium` prerequisite explicitly.
- Prettier (`npm run format:check`), `gofmt`, and `actionlint` never went red organically in hosted CI (only in local/planted-failure verification), because developers ran them locally before pushing.
- A few earlier PA#3 and PA#4 harness updates (`9c11715`, `b38668a`) were committed alongside milestone docs rather than in strictly separate commits.
- Earlier milestone assessment snapshots are preserved in [checks/pa3-self-assessment.md](checks/pa3-self-assessment.md) and Member A's local verification dossier is preserved in [checks/pa5-member-a.md](checks/pa5-member-a.md).

## What we would do differently

Start the full CI workflow (`.github/workflows/ci.yml`), formatter/linter configs, and `//go:build integration` separation on Day 1 of PA#2, and update `AGENTS.md` in its own commit on the exact day each incident is fixed rather than consolidating rules later.
