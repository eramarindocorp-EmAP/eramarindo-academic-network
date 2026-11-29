# EAN Neon PostgreSQL Deployment Runbook

## Environment map
| Environment | Neon branch | Database | Use |
|---|---|---|---|
| Development | development | ean | Feature development and synthetic data |
| Staging | staging | ean | Integration and UAT with synthetic/approved test data |
| Production | production | ean | Reserved only; EAN schema is intentionally not installed |

Neon project: eramarindo-academic-network (AWS Singapore, PostgreSQL 18).

## Migration order
Run migrations against Development first, validate, then Staging. Do not apply migrations to Production.

1. `db/migrations/202611290001_initial_ean_schema.sql`
2. `db/migrations/202611290002_runtime_onboarding_grants.sql`
3. `db/migrations/202611290003_runtime_privilege_alignment.sql`

Migration 003 revokes table-level and column-level grants from `ean_app`. It grants SELECT only on the six account-lookup columns of `ean_users`; identity INSERT on approved `ean_users` columns; and SELECT plus INSERT on `ean_profiles.user_id` only, because profile creation uses `ON CONFLICT (user_id) DO NOTHING`. It grants no SELECT on academic profile attributes. The exact current migration statements were tested on isolated Neon branch `ean-pr3-final-migration-uat-20261129`: user insert with OIDC conflict handling, account lookup, profile upsert, and repeat upsert succeeded; protected account-status and academic-profile updates and membership/verification inserts were denied. Shared Development, Staging, and Production were not changed. Obtain database-operator approval before applying migration 003 to shared Development or Staging. Never apply it to Production under this runbook.

The web application must use `ean_app`, never the migration owner. Keep migration credentials outside the web runtime.

## Google Workspace OIDC — Auth.js
EAN's selected Workspace hosted domain is `eramarindo.com`. Auth.js requires a verified Google email and an exact match of Google's hosted-domain (`hd`) claim against `AUTH_GOOGLE_HD=eramarindo.com`. The authorization `hd` parameter is only a sign-in hint; the server-side claim check is the enforcement control. Invitation-only provisioning remains enabled.

The Google Workspace administrator must confirm that `eramarindo.com` is the organization's verified hosted domain expected in Google's ID token. The repository setting does not prove domain ownership or Workspace administration.

### Google Cloud Console setup
1. Use an organization-controlled Google Cloud project and obtain Workspace administrator authorization.
2. Configure OAuth consent/Google Auth Platform branding, audience, data access, and test users as required by Workspace policy.
3. Create separate OAuth Client IDs of type Web application for Development and Staging.
4. Register exact redirect URIs:
   - Local: `http://localhost:3000/api/auth/callback/google`
   - Development: `https://<approved-development-host>/api/auth/callback/google` (if hosted)
   - Staging: `https://<approved-staging-host>/api/auth/callback/google`
5. Register exact authorized JavaScript origins where required; do not use wildcard redirect URIs.
6. Set `AUTH_GOOGLE_HD=eramarindo.com` only after the Workspace administrator confirms the domain.
7. Never paste client secrets into GitHub source, issues, or chat.

### Runtime environment variables
Configure separately in each isolated runtime:
- `AUTH_SECRET`: unique random secret per environment.
- `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`: per-environment OAuth client credentials.
- `AUTH_GOOGLE_HD=eramarindo.com`: approved hosted domain.
- `DATABASE_URL`: correct Neon branch/database using `ean_app`.
- `EAN_ALLOW_SELF_SERVICE_SIGNUP=false`: keep disabled.
- `AUTH_TRUST_HOST`: set only when required by the trusted host/reverse proxy.

## Remaining verification
- [ ] Database operator approves migration 003 for shared Development and Staging.
- [ ] Verify Development/Staging runtime points to the correct Neon branch and uses `ean_app`.
- [ ] Verify `/api/health/database` returns 200 without exposing connection details.
- [ ] Workspace administrator confirms the domain; configure separate OAuth clients and secrets.
- [ ] Test successful login for an active invited Workspace account.
- [ ] Test denial for unverified email, personal Google account, mismatched domain, and unknown EAN account.
- [ ] Test session expiry, sign-out, tenant isolation, and reviewer authorization.
- [ ] Complete secret scanning, independent security review, backup/restore, rollback tests, and UAT.

## Release safety
No Production schema migration, credentials, DNS, or deployment is authorized. Obtain separate written approvals from security, privacy/legal, operations, finance, product owner, and deployment owner before release.
