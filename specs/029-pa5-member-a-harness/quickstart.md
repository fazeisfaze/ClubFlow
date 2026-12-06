# Dossier verification

1. Open the seven sections in [HARNESS.md](../../HARNESS.md). Run `git log --follow -p -- AGENTS.md` and inspect the cited incident and gate SHAs with `git show`.
2. Compare the commands and environment with [CI](../../.github/workflows/ci.yml). Run the listed gates using a disposable test database where applicable. Keep development results distinct from the final-commit output.
3. Compare the [root log](../../AI-LOG.md) with available PA2–PA4 records. Verify that additions are dated and that the PA5 report cites the correct artifacts.
4. Check the six maxima and the claim total in the [self-assessment](../../SELF_ASSESSMENT_REPORT.md). Confirm the outstanding evidence with B before treating the report as submission-ready.
