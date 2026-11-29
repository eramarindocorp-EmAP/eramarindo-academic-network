# CI and Security Validation

## Automated CI
GitHub Actions validates pushes to `main`, `development`, and `staging`, and pull requests targeting `development` or `staging`. It uses Node.js 22, installs dependencies, runs `npm audit --audit-level=high`, ESLint, and a Next.js production build. CI is a validation gate only; it does not deploy.

## Latest CI verification — 29 November 2026
- Workflow #128 (push) and #129 (pull_request) passed on commit `1af82549419c2ba4e1adef73dc6607d03ad6da18`.
- Workflow #134 passed on commit `f525192a7ba3a69360258951a8b3d63f758438b2`.
- Workflow #139 passed on commit `f2bbcfb44e8967a928f60e6962bad1f2162f2150`.
- Each successful run completed dependency installation, `npm audit --audit-level=high`, ESLint, and Next.js production build.
- The current PR head includes a subsequent database privilege refinement; its own CI run must finish before the current head is considered CI-green.
- CI validates source/build only. It does not prove live Google OAuth, production-like authorization, or UAT.

## Database security model
- Neon PostgreSQL is accessed only from trusted server-side application code.
- The browser never receives a PostgreSQL connection string or connects directly to the database.
- OIDC issuer and subject map to an internal EAN user UUID.
- Onboarding is invitation-only by default. Self-service signup is disabled unless explicitly enabled in an isolated test environment.
- Each protected API request must enforce user status, institution scope, and role authorization on the server.
- The migration owner role is never used by the application.
- The current account lookup selects only `id`, `oidc_issuer`, `oidc_subject`, `email`, `display_name`, and `status` from `ean_users`.
- Profile creation uses `INSERT ... ON CONFLICT (user_id) DO NOTHING`; the runtime role therefore receives SELECT and INSERT on `ean_profiles.user_id` only. It receives no SELECT on academic profile attributes.
- The runtime role receives narrowly scoped identity INSERT columns on `ean_users`; it cannot write account status or academic profile attributes.
- The current runtime code does not yet implement institution, membership, verification-request, or audit-event API workflows. Their table privileges are not granted to the application role by the aligned migration.
- Reviewer decisions, academic identifiers, verification outcomes, and account status require future trusted server workflows with authorization and audit logging.
- No Supabase Auth, Supabase RLS, Supabase URL, or Supabase client SDK is used.

## Google Workspace OIDC
- Auth.js built-in Google provider is configured in source; provider activation requires per-environment `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `AUTH_GOOGLE_HD`, and `AUTH_SECRET`.
- Callback path: `/api/auth/callback/google`.
- The sign-in callback denies unverified email and any missing or mismatched Google hosted-domain (`hd`) claim.
- Development and Staging must use distinct OAuth clients and distinct Auth.js secrets.
- Google Cloud Console configuration and Workspace domain approval are external administrator actions and have not yet been completed.
- No real Google sign-in or negative-path test has yet been run because OAuth credentials, Workspace administrator confirmation, and hosted Development/Staging origins are not yet supplied.

## Manual validation status
- Neon project `eramarindo-academic-network` is provisioned in AWS Singapore, PostgreSQL 18.
- Branches `production`, `development`, and `staging` and database `ean` exist.
- The six EAN tables, supporting indexes, and timestamp triggers are present on `development` and `staging`.
- The six EAN tables are absent from `production`; production remains an empty release boundary.
- The `ean_app` role exists on Development and Staging.
- Read-only privilege inspection found broader column-level SELECT/INSERT/UPDATE grants than the current application path needs.
- Earlier privilege tests on isolated branches confirmed that protected account-status and academic-field writes and membership/verification/audit writes can be denied.
- A test of the narrowed profile INSERT initially showed that `ON CONFLICT (user_id)` also requires SELECT on the conflict-key column. The current migration now grants SELECT and INSERT on `ean_profiles.user_id` only, with no access to academic profile fields.
- The exact current migration version must be exercised on a fresh isolated Neon branch with positive and negative checks before shared-branch application. Shared Development, Staging, and Production remain unchanged by these tests.
- Do not apply the migration to shared Development or Staging until the database operator approves it. Never apply it to Production under this runbook.
- Neon branch protection could not be enabled on the current plan; the Neon branch records are unprotected.
- GitHub branch protection has been configured through repository Settings for `main` and `staging`; screenshot confirmation was provided in the project conversation.

## Remaining validation
- Complete positive and negative tests against the exact current migration, including the `ean_profiles.user_id` conflict-key permission.
- Confirm the current Google Workspace hosted domain and configure OAuth web clients separately for Development and Staging.
- Configure server-only secrets in each approved runtime; do not commit credentials or send client secrets in chat.
- Obtain the actual Development/Staging hostnames and register exact callback URLs.
- Test successful login for an active invited Workspace account.
- Test denial for unverified email, personal Google account, mismatched Workspace domain, and unknown EAN account.
- Test session expiry, sign-out, cross-user isolation, institution-level role boundaries, and reviewer authorization at the API layer.
- Test that users cannot self-assign academic IDs, verification status, or reviewer decisions.
- Run secret scanning, independent security review, backup/restore, migration rollback testing, and UAT with synthetic data.
- Obtain release-owner approval before merge/release.

## Release control
Development and Staging use non-production data. Production remains disconnected and must not receive schema promotion, credentials, DNS, or deployment until security, legal/privacy, operations, finance, product-owner, and explicit deployment-owner approvals are recorded.
