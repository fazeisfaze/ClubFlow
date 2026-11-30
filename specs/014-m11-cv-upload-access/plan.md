# Implementation Plan: M11 — CV selection and access

**Date** 2026-11-30 · **Spec** [M11](spec.md) · **Status** P6 review draft · **Owner** Member A · **Reviewer** Member B

## Summary

Validate selected PDF parts and reuse B's assignment/ownership access path. The requirement and acceptance pairs are `A-M11-FR-001…003` and `A-M11-AC-001…003`. Use the [shared acceptance requirements](../PA3-member-A.md#shared-requirements-and-acceptance) and the [integration plan](../_crosscutting/pa3-a/plan.md).

## Technical Context

- **Runtime and scope** — Node 24 for the Node-only mock and tests. React, Vite and local Tailwind for the static browser build. PA3 only.
- **Dependencies** — M10/M14 and B M20. M01 supplies the protected blob request.
- **HTTP boundary** — [05-applications](../../docs/api/05-applications.md) · CV part. [08-interviews](../../docs/api/08-interviews.md) · GET `/api/applications/:id/cv`.
- **Data and owner** — Browser owns actual selected File while the form is mounted. Mock stores an attachment reference only and returns its sample PDF for an allowed application.
- **Quality target** — Work from the production build at 360, 768 and 1280 px. Test allowed and denied roles and normal, slow, error and empty screens where the module reads data.

## Constitution Check

P3 requirements and the P5 direction have requester approval. The contract-only change needs peer review and a staging commit before dependent provider or consumer work. Use the API as the source of business data. Write and run the behavioral RED first. Record a baseline-passing characterization as such, preserve passing B assertions and verify the resulting work against the approved contract.

## Project Structure

### Documentation

Use [spec.md](spec.md), [requirements checklist](checklists/requirements.md), [shared P4 decisions](../_crosscutting/pa3-a/research.md) and the canonical [contract inventory](../../docs/api/README.md).

### Source Code

- **Reuse** — `client/src/lib/api/request.mjs`, `client/src/features/pa3/Interviews.jsx`, `mock/server.mjs`, `mock/data/sample-cv.pdf`.
- **Proposed changes** — `client/src/features/pa3/ApplicationCvField.jsx` (proposed). Reuse the protected read handler and PDF fixture for new records..
- **UI and data states** — `#/apply` visibly labels the file and wires 400/413 errors. The review drawer and Interviewer detail use an authorized request and revoke object URLs when finished.
- **Provider and fixture behavior** — Validate a nonempty part, PDF media type and suffix, 5,000,000-byte file bound and 6,000,000-byte HTTP body cap. Keep B owning and assigned scopes.

## Verification and delivery

1. **RED first** — Submit exact-limit and limit-plus-one fictional PDF cases, then read the successfully attached reference. RED for new write/attachment behavior. Existing B CV reads are characterization, with their baseline behavior recorded.
2. **GREEN boundary** — Validate selected PDF parts and reuse B's assignment/ownership access path. Keep implementation within the paths above and re-run unchanged target assertions.
3. **Positive, negative and boundary coverage** — Test wrong MIME/suffix, missing token, wrong Applicant, assigned after confirmation, unassigned and pre-confirmation. Validate a failed write leaves no attachment.
4. **Commands and evidence** — Run the relevant unit/HTTP tests through root `npm test` and use `node --test tests/pa3-mock.test.mjs` for existing B coverage on the replay-capable revision. Run `npm run lint`, `npm run format:check`, `npm run build` and the applicable production preview smoke. Add HTTP scenarios to proposed `tests/pa3-a-mock.test.mjs` or browser scenarios to proposed `scripts/check-pa3-a.mjs` under the single-writer policy. Record actual RED/GREEN commands, outputs and review evidence in the later `tasks.md`, `checks/pa3-a-verification.md` and `AI-LOG.md`. See [Quickstart](../_crosscutting/pa3-a/quickstart.md).

## Complexity Tracking

Rollback new attachment integration independently of B's stable PDF reader. Re-run existing allowed/denied B CV cases.
