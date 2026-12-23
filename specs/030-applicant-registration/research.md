# Phase 0 Research — Applicant Registration

## RQ-1 · Scope and current entry points

**Decision**: Propose a post-course extension to C2 with a C5 entry point. Retain Applicant, Executive and Interviewer roles and the existing JWT session contract. Public signup creates only Applicants.

**Rationale**: The [constitution](../../.specify/memory/constitution.md#article-ii--immutable-product-scope-and-identities) and [brief](../../pdfs/ClubFlow-final-project-brief.pdf) specify provided accounts. React uses a shared [AuthContext](../../client/src/features/pa3/AuthContext.jsx). [Workspace](../../client/src/features/pa3/Workspace.jsx) already selects a landing route and checks the signed-in role before returning to Apply. The server stores trusted identity in ClubFlow's own session. [Current login implementation](../../server/internal/service/service.go) · [Current contract](../../docs/api/01-auth.md).

**Alternatives considered**: Adding a public role selector would break the access boundary. A separate SPA session would duplicate logout and authorization. A scope amendment is needed before behavioral work.

## RQ-2 · Mailbox ownership and password limits

**Decision**: Collect name, email and password, then require a short-lived, browser-bound email code before creating the user. Use existing bcrypt with 15 Unicode code points minimum and 72 UTF-8 bytes maximum for new passwords. Preserve the existing seeded sign-in policy.

**Rationale**: Activating only after verification prevents an unverified address from reserving the active account. Browser continuity prevents a forwarded or misdirected code from finalizing another browser's pending credentials. Go bcrypt rejects inputs over 72 bytes. Use a provider-neutral mail adapter with a proposed HTTPS provider, initially Resend if approved and a sender domain is available. Railway documents SMTP restrictions by plan. [Go bcrypt](https://pkg.go.dev/golang.org/x/crypto/bcrypt#GenerateFromPassword) · [Railway outbound email](https://docs.railway.com/networking/outbound-networking).

**Alternatives considered**: Immediate self-signup leaves email ownership unknown. SMTP adds a platform dependency. An inbox link is viable, but a code keeps users in the originating Apply tab and avoids scanner visits activating an account.

## RQ-3 · Google identity and session handoff

**Decision**: Use Google's server-side OpenID Connect authorization-code flow with PKCE S256, browser-bound state and nonce. Request `openid email profile`. At callback, validate the provider token with reviewed libraries, check nonce explicitly and look up the canonical Google issuer and subject before email. A first registration accepts an eligible Google-hosted verified email. A colliding email does not authorize account linking. Returning Google users resolve by issuer and subject, without changing stored email or role.

**Rationale**: A Google email can change. Google also documents that verified third-party addresses can change ownership after initial Google verification. The exact real callback is `/api/auth/google/callback` on the frontend origin. The Vite and Caddy proxies route `/api` to Go. Use a fixed hash route for completion and a single-use, HttpOnly cookie for the session exchange. The [client transport](../../client/src/lib/api/request.mjs) rejects HTTP redirects, so use top-level form navigation to start Google. [Google OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect) · [Google token verification](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token) · [OAuth security guidance](https://www.rfc-editor.org/rfc/rfc9700.html) · [go-oidc verifier](https://pkg.go.dev/github.com/coreos/go-oidc/v3/oidc#IDTokenVerifier.Verify) · [Railway Caddy config](../../client/Caddyfile).

**Alternatives considered**: A browser SDK introduces an external runtime script. Returning Google or ClubFlow tokens in the redirect exposes them to browser history and logging. Email-based linking would conflate contact address and identity. Use locally packaged approved Google branding if the official artwork is included. [Google branding guidance](https://developers.google.com/identity/branding-guidelines).

## RQ-4 · Existing data and compatibility

**Decision**: Add a numbered migration, retain users and ownership IDs, and enforce case-insensitive uniqueness at the database. Use a separate Google identity record and nullable password hashes for Google-only users. Treat the frozen login contract and PA3 examples as baseline compatibility checks.

**Rationale**: Login currently uses `LOWER(email) OR LOWER(handle)`, while the original migration only has case-sensitive unique constraints. Inspect legacy rows for conflicts before creating the new index. The current migration runner executes only `001_init.sql`, and Seed truncates tables. Applicant records use the account ID for ownership and already fall back to that ID for scheduling identity when `resource_id` is empty. [Login query](../../server/internal/repo/postgres/store.go) · [Migration](../../server/migrations/001_init.sql) · [Migration runner](../../server/internal/repo/postgres/migrate.go) · [Seed](../../server/internal/repo/postgres/seed.go) · [Application ownership](../../server/internal/service/application_service.go).

**Alternatives considered**: A second user table would split ownership and session rules. Fictitious passwords for Google-only accounts would create unnecessary credentials. Folding new examples into the numeric PA3 resource set would change the existing 44-example replay.

## RQ-5 · Operational defaults and test seams

**Decision**: Ship both public methods disabled by default. Use a fake mail adapter and local OIDC provider in tests. Validate the real Gmail/Workspace path separately on staging or Railway with a test account. If the enabled provider is unavailable, the route should offer a safe failure and leave other auth methods usable.

**Rationale**: CI and the offline seeded demo must operate without Google, transactional mail or secrets. Persist short-lived attempts and rate limits in PostgreSQL so parallel API instances share state. Introduce no new network dependency to existing login on bootstrap.

**Alternatives considered**: An in-memory-only OAuth store loses attempts on restart and fails across instances. Live provider integration in every CI run makes unrelated changes depend on third-party availability.
