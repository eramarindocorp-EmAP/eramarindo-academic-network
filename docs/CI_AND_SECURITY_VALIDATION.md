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

## CI findings and remediation — 29 November 2026
- Workflow #99 passed dependency installation, npm audit, ESLint, and Next.js production build.
- Workflow #101 passed the same four checks after the profile-provisioning change.
- Subsequent commits align package version 0.2.0, include `main` in CI triggers, and add the least-privilege onboarding migration. A new workflow run must validate these latest commits before PR #3 is considered fully CI-green.
- Earlier CI failures from ESLint ESM import resolution, flat-config compatibility, root Auth.js module aliasing, and Auth.js session type collision were corrected in subsequent commits.

## Manual validation status
- Neon project `eramarindo-academic-network` is provisioned in AWS Singapore, PostgreSQL 18.
- Branches `production`, `development`, and `staging` and database `ean` exist.
- The six EAN tables, supporting indexes, and timestamp triggers are present on `development` and `staging`.
- The six EAN tables are absent from `production`; production remains an empty release boundary.
- The `ean_app` role exists on development and staging. Runtime privilege checks confirm it can read user/profile/institution/membership data and insert only the limited identity fields needed for controlled onboarding. It cannot set user status, academic IDs, verification decisions, or delete audit events.
- Neon branch protection could not be enabled on the current plan; branch records remain unprotected.
- GitHub main branch protection is not confirmed. The connected GitHub integration does not have permission to read or configure the branch-protection endpoint. Configure it in repository Settings before allowing releases.

## Remaining validation
- Run CI against the latest PR head after the final migration/docs commits.
- Select and configure an OIDC identity provider and secrets; real sign-in has not been tested.
- Test cross-user isolation, institution-level role boundaries, and reviewer authorization at the API layer.
- Test that users cannot self-assign academic IDs, verification status, or reviewer decisions.
- Run secret scanning, independent security review, backup/restore, and migration rollback testing.
- Configure restricted staging hosting, DNS, and deployment secrets only after the provider and environment owners are approved.
- Complete UAT with synthetic data and obtain release-owner approval.

## Release control
Development and staging use non-production data. Production remains disconnected and must not receive schema promotion, credentials, DNS, or deployment until security, legal/privacy, operations, finance, product-owner, and explicit deployment-owner approvals are recorded.
