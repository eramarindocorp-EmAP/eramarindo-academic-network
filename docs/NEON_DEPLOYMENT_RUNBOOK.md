# EAN Neon PostgreSQL Deployment Runbook

## Environment map
| Environment | Neon branch | Database | Use |
|---|---|---|---|
| Development | development | ean | Feature development and synthetic data |
| Staging | staging | ean | Integration and UAT with synthetic/approved test data |
| Production | production | ean | Reserved only; EAN schema is intentionally not installed |

Neon project: eramarindo-academic-network (AWS Singapore, PostgreSQL 18).

## Migration order
Run migrations against Development first, validate, then Staging. Do not apply migrations to Production as part of this runbook.

1. `db/migrations/202611290001_initial_ean_schema.sql`
2. `db/migrations/202611290002_runtime_onboarding_grants.sql`
3. `db/migrations/202611290003_runtime_privilege_alignment.sql`

Migration 003 revokes table-level and column-level grants from `ean_app`. It grants SELECT only on the six account-lookup columns of `ean_users`; it grants identity INSERT on approved `ean_users` columns; and it grants SELECT plus INSERT on `ean_profiles.user_id` only, because the profile upsert uses `ON CONFLICT (user_id) DO NOTHING`. It grants no SELECT on academic profile attributes. Test the exact committed migration on a disposable Neon branch and verify the allowed lookup/upsert path and denied privileged operations. Do not apply it to shared Development or Staging until checks pass and the database operator approves. Never apply it to Production under this runbook.

The runtime role must be provisioned separately. The web application must use `ean_app`, never the migration owner. Do not place owner credentials in the web runtime.

## Google Workspace OIDC — Auth.js

EAN's selected Workspace hosted domain is `eramarindo.com`. Auth.js uses the built-in Google provider. The application requires a verified Google email and an exact match between Google's hosted-domain (`hd`) claim and `AUTH_GOOGLE_HD=eramarindo.com`. The authorization `hd` parameter is only a sign-in hint; the server-side claim check is the enforcement control. Invitation-only account provisioning remains enabled.

**Important domain prerequisite:** The Google Workspace administrator must confirm that `eramarindo.com` is the organization's verified hosted domain (or change the configured value to the actual hosted domain expected in Google's ID token). This repository setting does not itself prove domain ownership or Workspace administration.

### Google Cloud Console setup
1. Use an organization-controlled Google Cloud project and confirm the Google Workspace administrator authorizes the application.
2. Configure the OAuth consent screen / Google Auth Platform branding, audience, data access, and test users as appropriate for the Workspace policy.
3. Create OAuth Client IDs of type Web application. Use separate OAuth clients for Development and Staging; do not reuse credentials between environments.
4. Add the exact Authorized redirect URI for each environment:
   - Local development: `http://localhost:3000/api/auth/callback/google`
   - Development hosted preview: `https://<approved-development-host>/api/auth/callback/google` (only if used)
   - Staging: `https://<approved-staging-host>/api/auth/callback/google`
5. Register exact authorized JavaScript origins where required by the Google console. Do not use wildcard redirect URIs.
6. Set `AUTH_GOOGLE_HD=eramarindo.com` in both Development and Staging, only after the Workspace administrator confirms this is the hosted domain expected in Google's ID token.
7. Do not paste client secrets into GitHub source, issues, chat, or client-side variables.

### Auth.js environment variables
Configure separately in each isolated runtime:
- `AUTH_SECRET`: unique, cryptographically random secret of at least 32 characters per environment.
- `AUTH_GOOGLE_ID`: OAuth Client ID for that environment.
- `AUTH_GOOGLE_SECRET`: OAuth Client Secret for that environment.
- `AUTH_GOOGLE_HD=eramarindo.com`: approved Workspace hosted domain, without @.
- `AUTH_TRUST_HOST`: only set to true when required by the trusted hosting platform/reverse proxy.
- `DATABASE_URL`: that environment's Neon connection string using the least-privilege `ean_app` role.
- `EAN_ALLOW_SELF_SERVICE_SIGNUP=false`: keep disabled.

The Google callback path is `/api/auth/callback/google`. Google redirect URI matching is exact. The application fails closed when any required Google setting is missing, when the email is not verified, or when the hosted-domain claim does not match the configured Workspace domain.

## Application secrets
Set server-side values only in the selected Development or Staging runtime. Never commit values or prefix secrets with `NEXT_PUBLIC_`.

- `DATABASE_URL`: Neon Development or Staging connection string using the `ean_app` runtime role and the `ean` database.
- `DATABASE_MIGRATION_URL`: owner/migration connection string. Keep outside the web runtime; use only for controlled migrations.
- `AUTH_SECRET`: per-environment Auth.js secret.
- `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `AUTH_GOOGLE_HD`: per-environment Google Workspace configuration.

## Verification checklist
- [ ] Google Workspace administrator confirms `eramarindo.com` is the hosted domain expected in Google's ID token.
- [ ] Confirm the deployment points to the correct Neon branch and database.
- [ ] Confirm the web runtime uses `ean_app`, not `neondb_owner`.
- [ ] Test migration 003 on a disposable branch, including profile `ON CONFLICT (user_id)` and denied protected writes.
- [ ] Obtain explicit database-operator approval before applying migration 003 to shared Development and Staging.
- [ ] Confirm `/api/health/database` returns 200 without disclosing connection details.
- [ ] Confirm the Google OAuth client and exact redirect URI for each environment.
- [ ] Test successful login for an active invited Workspace account.
- [ ] Test denial for an unverified email, a different Workspace domain, and a personal Google account.
- [ ] Test denial for unknown users while invitation-only mode is active.
- [ ] Confirm session expiry and sign-out.
- [ ] Confirm the runtime role cannot set user status, academic IDs, verification decisions, reviewer assignments, or write to membership/verification tables.
- [ ] Test cross-user and cross-institution authorization at every protected API before those APIs are enabled.
- [ ] Test backup/restore and migration rollback in a disposable test branch.
- [ ] Complete UAT and obtain release-owner approval.

## Release safety
No Production schema migration, Production credentials, Production DNS, or Production deployment is authorized by this runbook. Obtain separate written approval from the deployment owner after security, privacy/legal, operations, finance, and UAT sign-off.
