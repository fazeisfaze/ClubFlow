# ClubFlow CI and pull requests

ClubFlow adapts LittleBird's separate frontend and backend verification, PostgreSQL integration
tests, branch and title checks, path labels, and review checklist. ClubFlow uses `main` as the
integration branch. Deployment, Jira, and release promotion through `staging` are specific
to LittleBird's process.

1. Start from the latest green `main`. Use `<type>/<short-description>`, for example
   `ci/verify-clubflow`.
2. Open a PR into `main` with a Conventional Commits title, for example
   `ci: verify ClubFlow on pull requests`. Fill in the template with the change, applicable
   requirements, test results, and evidence.
3. Ask the other teammate to review both the implementation and tests. Merge after approval and
   green checks. In GitHub, a maintainer should protect `main`, require one approval, and require
   **React and Tailwind**, **Chi and Testify**, **PostgreSQL integration**,
   **Workflow and Spec Kit checks**, and **Branch and PR title**.

The CI workflow runs on pushes, PRs to `main`, and manual dispatch. Labels are based on changed
paths and applied using configuration from the base branch. The label job does not run PR code.
The automation job runs actionlint and checks the Bash syntax of the existing Spec Kit scripts.
To run these same checks locally from the repository root:

```sh
go run github.com/rhysd/actionlint/cmd/actionlint@v1.7.11
for script in .specify/scripts/bash/*.sh; do
  bash -n "$script" || exit 1
done
```

Run the frontend gates from the repository root with Node 24 and Java 21 or later:

```sh
npm ci
npm run format:check
npm run lint
npm test
npm run build
npx --no-install playwright install chromium
npm run test:browser
```

ESLint checks React and JavaScript sources, scripts, and tests. Prettier checks the new CI and
JavaScript tooling files so the initial adoption does not reformat the prototype. The browser test
opens all three existing hash routes at 360, 768, and 1280 px against `dist/`. It checks the screen
heading, horizontal overflow, page errors and external requests, then validates each rendered HTML
file with Nu HTML Checker. Screenshots and rendered HTML are written to `.cache/browser-check/`
and uploaded by CI. Set `BROWSER_EXECUTABLE` to use an installed Chromium-based browser locally.

See [BACKEND.md](BACKEND.md) for the Go checks and the disposable PostgreSQL setup. The required
checks and teammate review are repository settings. Workflow files alone cannot enforce them.
