# CI and Security Validation

## Automated CI
GitHub Actions validates pushes to `main`, `development`, and `staging`, and pull requests targeting `development` or `staging`. It uses Node.js 22, installs dependencies, runs `npm audit --audit-level=high`, ESLint, and a Next.js production build. CI is a validation gate only; it does not deploy.

## Latest CI verification — 29 November 2026
- Workflow #128 (push) and #129 (pull_request) passed on commit `1af82549419c2ba4e1adef73dc6607d03ad6da18`.
- Workflow #134 passed on commit `f525192a7ba3a69360258951a8b3d63f758438b2`.
- Workflow #139 passed on commit `f2bbcfb44e8967a928f60e6962bad1f2162f2150`.
- Workflow #152 is running against an intermediate privilege-refinement commit; the newest documentation commits will also require CI completion.
- Successful workflows include dependency installation, `npm audit --audit-level=high`, ESLint, and Next.js production build.
- CI validates source/build only. It does not prove live Google OAuth or end-to-end UAT.

## Database security model
- Neon PostgreSQL is accessed only from trusted server-side application code; browser clients never receive database credentials.
- OIDC issuer and subject map to an internal EAN user UUID. Onboarding remains invitation-only by default.
- The migration owner role is never used by the application.
- Account lookup selects only `id`, `oidc_issuer`, `oidc_subject`, `email`, `display_name`, and `status` from `ean_users`.
- Profile creation uses `INSERT ... ON CONFLICT (user_id) DO NOTHING`; the runtime role receives SELECT and INSERT on `ean_profiles.user_id` only.
- Identity INSERT on `ean_users` is restricted to approved OIDC identity columns. Account status and academic profile fields cannot be written by `ean_app`.
- No application privileges are granted on institutions, memberships, verification requests, or audit events.

## Google Workspace OIDC
- Auth.js Google provider requires per-environment `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `AUTH_GOOGLE_HD`, and `AUTH_SECRET`.
- Callback path: `/api/auth/callback/google`.
- Sign-in denies unverified email and missing/mismatched Google hosted-domain (`hd`) claims.
- Development and Staging require separate OAuth clients and Auth.js secrets.
- Workspace administrator confirmation, OAuth credentials, and hosted Development/Staging origins remain pending. Real login and denial-path tests have not been run.

## Manual validation status
- Neon project `eramarindo-academic-network` is provisioned in AWS Singapore, PostgreSQL 18. Development, Staging, and Production branches exist.
- EAN tables are present on Development and Staging; Production remains without the EAN schema.
- The original `ean_app` grants were broader than the current code path required.
- The exact current migration statements were applied on isolated Neon branch `ean-pr3-final-migration-uat-20261129`; shared Development, Staging, and Production were not changed.
- Positive tests passed: user INSERT with OIDC conflict handling, account lookup SELECT, profile INSERT with `ON CONFLICT (user_id)`, and repeat profile upsert.
- Negative tests passed: account-status UPDATE, academic-profile UPDATE, membership INSERT, and verification INSERT were denied.
- Privilege checks confirmed SELECT only on the six account-lookup columns of `ean_users` and on `ean_profiles.user_id`; no SELECT on academic profile fields.
- Synthetic test user/profile rows were removed after testing.
- Migration 003 has NOT been applied to shared Development or Staging. Database-operator approval is required before applying it there. Production remains excluded.
- Neon branch protection is unavailable under the current plan. GitHub branch protection for `main` and `staging` was previously configured.

## Remaining validation
- Obtain database-operator approval before applying migration 003 to shared Development and Staging.
- Confirm `eramarindo.com` is the organization's verified Workspace hosted domain; create separate OAuth clients and configure secrets securely.
- Provision Development/Staging hostnames and register exact callback URLs.
- Test successful invited-user login and denial for unverified, personal, mismatched-domain, and unknown accounts.
- Test session expiry, sign-out, cross-user isolation, institution role boundaries, and reviewer authorization.
- Run secret scanning, independent security review, backup/restore, rollback testing, and UAT with synthetic data.
- Obtain release-owner approval before merge/release.

## Release control
Development and Staging use non-production data. Production remains disconnected and must not receive schema promotion, credentials, DNS, or deployment until security, legal/privacy, operations, finance, product-owner, and explicit deployment-owner approvals are recorded.
