# CI and Security Validation

## Automated CI
GitHub Actions validates pushes to `main`, `development`, and `staging`, and pull requests targeting `development` or `staging`. It uses Node.js 22, installs dependencies, runs `npm audit --audit-level=high`, ESLint, and a Next.js production build. CI is a validation gate only; it does not deploy.

## Latest CI verification — 29 November 2026
- Workflow #128 (`push`) and #129 (`pull_request`) passed on commit `1af82549419c2ba4e1adef73dc6607d03ad6da18`.
- Workflow #134 passed on commit `f525192a7ba3a69360258951a8b3d63f758438b2`.
- The successful runs completed dependency installation, `npm audit --audit-level=high`, ESLint, and Next.js production build.
- The current PR head is newer than workflow #134; its CI run must be checked separately before treating the latest head as green.
- CI validates source/build only. It does not prove live Google OAuth, production-like authorization, or UAT.
- Earlier CI failures from ESLint ESM import resolution, flat-config compatibility, root Auth.js module aliasing, and Auth.js session type collision were corrected in subsequent commits.

## Database security model
- Neon PostgreSQL is accessed only from trusted server-side application code.
- The browser never receives a PostgreSQL connection string or connects directly to the database.
- OIDC issuer and subject map to an internal EAN user UUID.
- Onboarding is invitation-only by default. Self-service signup is disabled unless explicitly enabled in an isolated test environment.
- Each protected API request must enforce user status, institution scope, and role authorization on the server.
- The migration owner role is never used by the application.
- For the current sign-in/account-provisioning code path, `ean_app` requires SELECT on `ean_users` and `ean_profiles`, plus narrowly scoped INSERT columns on those two tables only.
- The current runtime code does not yet implement institution, membership, verification-request, or audit-event API workflows. Their table privileges are therefore not granted to the application role by the aligned migration.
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
- A read-only privilege inspection found broader column-level SELECT/INSERT/UPDATE grants than the current application path needs.
- Migration `202611290003_runtime_privilege_alignment.sql` was tested on isolated Neon branch `ean-pr3-security-test-20261129`, not on shared Development/Staging.
- On that test branch, the tested grant set allowed SELECT on `ean_users` and `ean_profiles`, identity INSERT on approved `ean_users` columns, and profile INSERT on `ean_profiles.user_id`.
- Negative tests confirmed `ean_app` was denied SELECT on institutions, memberships, verification requests, and audit events; denied account-status UPDATE; denied academic-ID UPDATE; and denied INSERT into membership and verification tables.
- Synthetic test account/profile rows were deleted after testing. Shared Development and Staging remain unchanged by this privilege-alignment test.
- The corrected migration explicitly revokes both table-level and column-level privileges before regranting the minimum required set.
- Do not apply the migration to shared Development or Staging until the database operator approves it. Never apply it to Production under this runbook.
- Neon branch protection could not be enabled on the current plan; the Neon branch records are unprotected.
- GitHub branch protection has been configured through repository Settings for `main` and `staging`; screenshot confirmation was provided in the project conversation.

## Remaining validation
- Re-run the corrected migration file on a fresh disposable branch using the exact committed SQL, then verify positive and negative privilege cases.
- Confirm the current Google Workspace primary domain and configure OAuth web clients separately for Development and Staging.
- Configure server-only secrets in each approved runtime; do not commit credentials or send client secrets in chat.
- Obtain the actual Development/Staging hostnames and register exact callback URLs.
- Test successful login for an active invited Workspace account.
- Test denial for unverified email, personal Google account, mismatched Workspace domain, and unknown EAN account.
- Test session expiry, sign-out, cross-user isolation, institution-level role boundaries, and reviewer authorization at the API layer.
- Test that users cannot self-assign academic IDs, verification status, or reviewer decisions.
- Run secret scanning, independent security review, backup/restore, and migration rollback testing.
- Complete UAT with synthetic data and obtain release-owner approval.

## Release control
Development and Staging use non-production data. Production remains disconnected and must not receive schema promotion, credentials, DNS, or deployment until security, legal/privacy, operations, finance, product-owner, and explicit deployment-owner approvals are recorded.
