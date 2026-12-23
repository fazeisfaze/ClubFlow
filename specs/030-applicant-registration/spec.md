# Feature Specification: Applicant Registration with Email and Google

- **Proposed feature branch**: `feat/applicant-registration`
- **Created**: 2027-01-12
- **Status**: Draft for post-course scope review
- **Input**: Allow account registration with email and password and registration using a Google account.

## User Scenarios & Testing

### User Story 1 - Register with email and password (Priority: P1)

A visitor opens registration, enters a name, email and password, and confirms access to the email address. They enter ClubFlow as an Applicant and can sign in later with the same credentials.

**Why this priority**: Applicants can join directly using an address they control.

**Independent Test**: Start signed out, register with a synthetic address, verify using the delivered code, sign out and sign in again. Exercise the entire flow with Google disabled.

1. **Given** an unused address, **When** a visitor submits valid details and confirms the issued code in the same browser, **Then** one Applicant account becomes active and the visitor is signed in.
2. **Given** a pending registration, **When** a visitor enters a wrong, expired or already used code, **Then** they cannot activate a new account and receive a recovery action.
3. **Given** an address already associated with an account, **When** a visitor restarts registration with that address in a different letter case, **Then** no account or credential is changed and the response gives a neutral route back to sign-in.

### User Story 2 - Continue with Google (Priority: P2)

A visitor chooses Continue with Google. On first success, an eligible Google account creates an Applicant. On later visits, the same Google identity signs into the same ClubFlow account.

**Why this priority**: Applicants who already use Google can join without a separate ClubFlow password.

**Independent Test**: Use a fresh eligible Google identity, complete consent, sign out and repeat. Check that the same account is returned and that an identity with a colliding email gains no access to the existing account.

1. **Given** an eligible Google identity with an unused verified address, **When** the visitor completes consent, **Then** one Applicant account is created and signed in.
2. **Given** an existing Google-backed ClubFlow Applicant, **When** they return with the same Google identity, **Then** they enter their original account even if Google now reports a different email address.
3. **Given** a different identity or an existing password/seeded account using the same address, **When** a visitor attempts registration with Google, **Then** no account is merged and the visitor is offered the existing sign-in method.

### User Story 3 - Return to the original application (Priority: P3)

A signed-out applicant who starts from Apply can register and resume that position application. Existing users can still choose their usual sign-in method.

**Independent Test**: Open a protected Apply link, complete each registration method and check the selected campaign and position survive. Repeat with a destination reserved for a different role.

1. **Given** a signed-out visitor following Apply, **When** they complete either registration method, **Then** the same position form opens with no application submitted yet.
2. **Given** an external, invalid or privileged destination, **When** an Applicant signs in, **Then** they land on the normal Applicant home.
3. **Given** a cancelled or unavailable Google flow, **When** the visitor returns to ClubFlow, **Then** they can retry or choose email registration while retaining the intended Apply destination when known.

### Edge Cases

- Two verification requests or Google callbacks arrive together for the same address or identity. At most one account is created.
- Mail delivery fails or a code expires. The user can request a replacement. The replacement invalidates the prior code for that attempt.
- A Google account uses an unverified or externally hosted address. Offer the email verification path.
- Google is disabled or unreachable. Email registration, when enabled, and existing password sign-in remain usable.
- The user submits invalid form data. Keep name, address and destination for correction. Clear sensitive fields when restarting the flow.

## Requirements

### Functional Requirements

- **FR-001**: Provide registration and sign-in navigation in the signed-out UI, with labeled fields, validation feedback, pending states and retry paths.
- **FR-002**: Confirm that the visitor controls the address before activating a password account. A code expires after 10 minutes, can be used once and permits at most five incorrect attempts.
- **FR-003**: Store one account per case-insensitive email. Never overwrite an existing credential or silently merge accounts because their emails match.
- **FR-004**: Continue with Google creates or signs into an Applicant using a verified Google identity. Returning users are recognized by their Google account identity. A new Google signup needs an eligible verified address.
- **FR-005**: Public signup creates only Applicants. Existing Executive and Interviewer accounts remain accessible through their established sign-in and protected by the same role restrictions.
- **FR-006**: After success, return to the original permitted destination or to the Applicant home. Visiting registration or completing sign-in never submits an application.
- **FR-007**: Sign-out ends the browser session. Password and Google sign-in each restore the right account on a new visit.
- **FR-008**: Reject expired, cancelled, repeated or invalid Google attempts without creating an account or exposing credential material. Bound repeated verification and registration attempts.
- **FR-009**: Display actionable, neutral duplicate and failure messages that avoid publicly disclosing whether a password account exists.
- **FR-010**: Keep existing seeded sign-in and role flows usable offline. Registration methods can be enabled independently of each other.

### Key Entities

- **Applicant account**: Stable account identifier, display name, email and Applicant role.
- **Sign-in method**: A password credential or a verified Google identity tied to one account.
- **Registration attempt**: A temporary record that tracks email verification or Google consent, browser continuity and the requested destination.

## Success Criteria

### Measurable Outcomes

- **SC-001**: In scripted acceptance tests, one valid email attempt and one valid Google attempt each create exactly one Applicant and allow sign-in after sign-out.
- **SC-002**: Duplicate, concurrent and expired attempts create zero extra accounts and grant zero unintended sessions in the defined tests.
- **SC-003**: Both methods return to the original position in the Apply scenario. All external and wrong-role destinations in the test set fall back to the Applicant home.
- **SC-004**: All three seeded roles still sign in on the local offline build and retain their prior access boundaries.
- **SC-005**: Each new screen can be completed with keyboard navigation at 360, 768 and 1280 CSS pixels, including recovery after invalid input.

## Assumptions

- This is a proposed post-course extension to C2 and its Apply entry point. The submitted coursework can continue with seeded accounts.
- First release supports public Applicant signup only. Account linking, password recovery, university identity verification and elevated-role provisioning are outside this proposal.
- First-time Google signup accepts Google-hosted verified addresses, including Gmail and verified Google Workspace addresses. The standard email verification flow covers other addresses.
- A deployment owner must provide a transactional mail service and a Google Web client before enabling the respective public method.

## Follow-up scope · Account type selection

On the post-course feature branch, signup offers Applicant and Executive. An Executive signup requires an administrator-configured invitation tied to the person's verified email. Success creates one Executive account and opens the Executive home. A missing, wrong or mismatched invitation creates no account. Repeat sign-in keeps the account's stored role. The change does not offer Interviewer signup or alter the PA6 baseline. [Updated API contract](../../docs/api/account-registration.md).
