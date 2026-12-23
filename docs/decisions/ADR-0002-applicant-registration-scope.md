# ADR 0002 · Post-course Applicant Registration

- **Status**: Authorized by requester for implementation on the feature branch
- **Date**: 2027-01-12
- **Review refs**: `feat/applicant-registration` for the extension and `final` for the submitted build.

## Context

The final project brief and Article II define provided accounts for three roles. The requester directed us to create a branch and implement the planned post-course feature. Article XI calls for peer approval on the shared API and migration. Article XIV requires both developers' approval for a scope amendment.

## Proposed decision

Allow public Applicant account creation through mailbox-verified email/password and Google OpenID Connect on the post-course branch. Retain privileged role provisioning and the seeded offline behavior. Store new identities in the existing PostgreSQL database via Go. Require a reviewed additive migration, stable ownership IDs, independent default-off signup flags and no auto-linking from a matching email. Keep the original coursework baseline tied to its existing ref.

## Impact and review

- Review the registration scenarios and compatibility requirements in the [feature spec](../../specs/030-applicant-registration/spec.md).
- Review the [draft API](../../specs/030-applicant-registration/contracts/auth-registration.md) and [data model](../../specs/030-applicant-registration/data-model.md) before changing the shared API or schema.
- Confirm the proposed maintained Go OIDC dependencies and transactional mail adapter before dependency changes.
- Check seeded C2 login, C5 Apply navigation, S4 ownership, CI, documentation and traceability. Record any applicable change to course requirements separately through the course authorities.

## Evidence of approval

The requester authorized the post-course implementation, commits, push and pull request in this conversation and explicitly waived prior second-member approval for work on this branch. Peer review remains part of the pull request process. No merge or production rollout was authorized. See the [task register](../../specs/030-applicant-registration/tasks.md) for implementation status.

## Follow-up · Executive invitations

The requester subsequently asked for an Applicant or Executive choice on this feature branch. Public Applicant signup remains available through either registration method. Executive signup requires a server-configured invitation for a specific verified email. Use the [revised account contract](../api/account-registration.md) for the additional role and setup conditions.
