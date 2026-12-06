# PA5 Member A verification

**Date** 7 December 2026 · **Scope** Development checkout at `29f0773cefbf0190bdc2f049770822cbbbfd3479` plus local documentation changes.

## Local gate results

| Command | Observed outcome |
| --- | --- |
| `npm run format:check` | Passed. All files in the configured scope use Prettier code style. |
| `npm run lint` | Passed. |
| `PA3_FULL_REPLAY=1 npm test` | 43 passed, zero failed or skipped. Includes both the complete contract and ordered replay checks. |
| `npm run test:client` | Five Vitest cases passed. |
| `npm run build` with output redirected to `.cache/pa5-a-build` | Passed, 53 modules transformed. Vite reported two ignored React Router module directives. |
| `npm run test:browser` with installed Edge | Nine route and viewport combinations on the tracked PA3 bundle passed, including rendered HTML validation. |
| `node scripts/check-pa3-a-campaign.mjs` with installed Edge | The new-campaign walkthrough reached the owned result notice and validated 33 integrated rendered pages. |
| `go test ./...` from `server/` | The first attempt hit Windows cache permissions. Retrying with workspace-local `GOCACHE` passed. |
| `go vet -tags integration ./...` from `server/` | Passed with workspace-local `GOCACHE`. |

These results are development evidence. The PA5 final run requires every documented gate, including the race and PostgreSQL lanes, at the approved SHA.

## Historical evidence

- Confirmed Actions run `46247628456` failed at CI introduction, `46247722787` passed at correction `4883f73`, and integrated PA3 run `46417647596` passed. [Run trace and scope](../HARNESS.md#2-the-gates)
- Inspected the rules-file history and the three incident correction diffs. Both the original PA2 snapshot and its rewritten version are recorded as one historical introduction. [Rules timeline](../HARNESS.md#4-rules-file-timeline) · [Incidents](../HARNESS.md#5-self-review)
- Compared the root log with the `AI-LOG.md` entries in the available local PA3 packages `pa3-submit-9c11715`, `pa3-submit-d529513` and `pa3-final-29f0773`. The corresponding 270-, 277- and 277-line prefixes matched after line-ending normalization. The available package copies do not establish which ZIP reached Classroom. Exact PA2 and PA4 course copies were unavailable here.
- A Git path-history query on available refs returned no `.env`, `.pem`, `.key` or `.pfx` files under the scanned patterns. Git ignores local environment files and `node_modules`. This filename check does not establish that other named files are free of secrets. [Environment template](../server/.env.example)

## Release handoff

Available local evidence supports the draft claim only. The current checkout has no `final` tag and both required submission artifacts are pending. Member B supplies the fresh-checkout gate transcript and multi-milestone Actions capture. Both members review the report, original archive history and release revision before the approved submission. [Task register](../specs/029-pa5-member-a-harness/tasks.md)

## Dossier validation

Verified seven harness sections, 13 cited Git commit IDs and 54 relative links and anchors across the new dossier and design files. The six report rows sum to 73 out of 100. The tracked `brief.md` and `AI-LOG.md` entries remained intact, and the archived PA3 assessment matches the original bytes.
