# Phase 1 Quickstart — Verification Plan

These scenarios describe acceptance after implementation. The endpoints in the [draft contract](contracts/auth-registration.md) are planned interfaces.

## Local, disposable setup

1. Follow [BACKEND.md](../../BACKEND.md) for Go, PostgreSQL 17 and the two disposable databases. Preserve a copy of the `001_init.sql` fixture for an upgrade test. Use separate synthetic environments for the API and race tests, a repository-external upload directory and a local-only signing secret.
2. Start the API with `go run ./cmd/api` from `server/` and the frontend with `npm --prefix client run dev` from the root. Check `GET /api/ready`. In automated acceptance, inject a local mail capture and an OIDC issuer fixture through test wiring. Do not expose a production route that returns codes or accepts arbitrary provider identities.
3. Start at `#/public`, select Apply and open registration. Register a synthetic address, obtain its code from the test mail capture, verify and check the same Apply position opens. Sign out and log in with the registered password. Repeat with Google consent via the fixture.
4. Reload and confirm the account ID and role remain the same. Change the Google fixture's address but keep its subject and verify the same account signs in. Try a separate Google identity with an existing password/seeded email and verify both original accounts remain unchanged.
5. Test wrong and expired codes, resend, duplicated requests, canceled consent, expired or mismatched callback binding, a denied Executive destination and external returns. Attempt a second session exchange with the consumed grant. Check PostgreSQL row counts, then run the original seeded role and PA3 replay checks with both public methods disabled.

## Gates

- Root: `npm run format:check`, `npm run lint`, `PA3_FULL_REPLAY=1 npm test`, `npm run test:client`, `npm run build` and `npm run test:browser`, plus the PA3 campaign, public campaign and four mock mode walkthroughs in [HARNESS.md](../../HARNESS.md).
- From `server/`: `gofmt -l .`, `go vet -tags integration ./...`, `go test -race -count=1 -timeout 4m ./...`, `go test -race -tags integration -p 1 -count=1 -timeout 4m ./...` (with disposable PostgreSQL) and `go build ./...`.
- Capture the UI validation at 360, 768 and 1280 CSS pixels. Use keyboard navigation and confirm error feedback, Apply restoration and compatibility routes. Check the same-origin reverse proxy with the built frontend.

## Railway staging smoke

1. Use the frontend service's public HTTPS origin. Configure Caddy's existing `API_UPSTREAM`, set the matching public origin in Go and register the exact `https://<frontend-host>/api/auth/google/callback` URI in the Google OAuth Web client. Use separate credentials for local and deployed environments. Keep provider and mail credentials in backend variables only. [Google callback requirements](https://developers.google.com/identity/openid-connect/openid-connect).
2. Validate with a disposable staging database, a verified sender and controlled Google test users. Confirm that Caddy routes the actual callback, cookies survive the redirect, and no token is visible in the redirect URL or deployment logs. Test the chosen mail provider with a synthetic recipient. [Railway email guidance](https://docs.railway.com/networking/outbound-networking#email-delivery).
3. Check seeded logins while both signup flags are off. Enable email signup first and verify code delivery. Enable Google sign-in and then first-time Google signup after the staging smoke. A rollback of signup should leave existing password and Google users able to authenticate. Keep report links, commit SHA and CI logs without recording addresses, credentials or codes.
