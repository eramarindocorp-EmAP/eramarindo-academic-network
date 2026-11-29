# CI and Security Validation

## Automated CI
GitHub Actions validates pushes and pull requests targeting `main`, `development`, and `staging`. It uses Node.js 22, installs dependencies, runs `npm audit --audit-level=high`, ESLint, and a Next.js production build. CI is a validation gate only; it does not deploy.

## Database security model
- Neon PostgreSQL is accessed only from trusted server-side application code.
- The browser never receives a PostgreSQL connection string or connects directly to the database.
- OIDC issuer and subject map to an internal EAN user UUID.
- Onboarding is invitation-only by default. Self-service signup is disabled unless explicitly enabled in an isolated test environment.
- Each API request must enforce user status, institution scope, and role authorization on the server.
- The migration owner role is never used by the application.
- The `ean_app` runtime role receives read access and narrowly scoped inserts for identity onboarding; it cannot set account status, academic IDs, verification outcomes, reviewer assignments, or delete audit events.
- Verification status, academic identifiers, reviewer assignments, and decisions require authorized server workflows with audit logging.
- No Supabase Auth, Supabase RLS, Supabase URL, or Supabase client SDK is used.

## Google Workspace OIDC
- Auth.js built-in Google provider is configured in source; provider activation requires per-environment `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `AUTH_GOOGLE_HD`, and `AUTH_SECRET`.
- Callback path: `/api/auth/callback/google`.
- The sign-in callback denies unverified email and any missing or mismatched signed Google hosted-domain (`hd`) claim.
- Development and Staging must use distinct OAuth clients and distinct Auth.js secrets.
- Google Cloud Console configuration and Workspace domain approval are external administrator actions and have not yet been completed.
- No real Google sign-in or negative-path test has yet been run because OAuth credentials, Workspace domain, and a hosted staging origin are not yet supplied.

## CI findings and remediation — 29 November 2026
- Workflow #99 passed dependency installation, npm audit, ESLint, and Next.js production build.
- Workflow #101 passed the same four checks after the profile-provisioning change.
- Subsequent commits align package version 0.2.0, include `main` in CI triggers, and add the least-privilege onboarding migration.
- Earlier CI failures from ESLint ESM import resolution, flat-config compatibility, root Auth.js module aliasing, and Auth.js session type collision were corrected in subsequent commits.
- Google Workspace OIDC implementation changes are committed on `development`; the latest workflow run must finish before claiming the current head is CI-green.

## Manual validation status
- Neon project `eramarindo-academic-network` is provisioned in AWS Singapore, PostgreSQL 18.
- Branches `production`, `development`, and `staging` and database `ean` exist.
- The six EAN tables, supporting indexes, and timestamp triggers are present on `development` and `staging`.
- The six EAN tables are absent from `production`; production remains an empty release boundary.
- The `ean_app` role exists on development and staging. Runtime privilege checks confirm it can read user/profile/institution/membership data and insert only the limited identity fields needed for controlled onboarding. It cannot set user status, academic IDs, verification decisions, or delete audit events.
- Neon branch protection could not be enabled on the current plan; branch records remain unprotected.
- GitHub branch protection has been configured through repository Settings for `main` and `staging`; the screenshot confirmation was provided in the project conversation.

## Remaining validation
- Confirm the current Google Workspace primary domain and configure OAuth web clients separately for Development and Staging.
- Configure server-only secrets in each approved runtime; do not commit credentials or send client secrets in chat.
- Obtain the actual development/staging hostnames and register exact callback URLs.
- Test successful login for an active invited Workspace account.
- Test denial for unverified email, personal Google account, mismatched Workspace domain, and unknown EAN account.
- Test session expiry, sign-out, cross-user isolation, institution-level role boundaries, and reviewer authorization at the API layer.
- Test that users cannot self-assign academic IDs, verification status, or reviewer decisions.
- Run secret scanning, independent security review, backup/restore, and migration rollback testing.
- Complete UAT with synthetic data and obtain release-owner approval.

## Release control
Development and staging use non-production data. Production remains disconnected and must not receive schema promotion, credentials, DNS, or deployment until security, legal/privacy, operations, finance, product-owner, and explicit deployment-owner approvals are recorded.
