# EAN Neon PostgreSQL Deployment Runbook

## Environment map
| Environment | Neon branch | Database | Use |
|---|---|---|---|
| Development | development | ean | Feature development and synthetic data |
| Staging | staging | ean | Integration and UAT with synthetic/approved test data |
| Production | production | ean | Reserved only; EAN schema is intentionally not installed |

Neon project: `eramarindo-academic-network` (AWS Singapore, PostgreSQL 18).

## Migration order
Run migrations against development first, validate, then staging. Do not apply migrations to production as part of this runbook.

1. `db/migrations/202611290001_initial_ean_schema.sql`
2. `db/migrations/202611290002_runtime_onboarding_grants.sql`

The first migration creates the EAN tables, enums, indexes, and updated-at triggers. The second grants the `ean_app` role only the identity/profile insert columns required by the controlled onboarding flow.

## Application secrets
Set these as server-side environment variables in the selected deployment platform. Never commit values or prefix secrets with `NEXT_PUBLIC_`.

- `DATABASE_URL`: Neon development or staging connection string using the `ean_app` runtime role and the `ean` database.
- `DATABASE_MIGRATION_URL`: owner/migration connection string. Keep outside the web runtime; use only for controlled migrations.
- `AUTH_SECRET`: randomly generated high-entropy Auth.js secret.
- `AUTH_OIDC_ISSUER`: exact issuer URL from the approved identity provider.
- `AUTH_OIDC_CLIENT_ID` and `AUTH_OIDC_CLIENT_SECRET`: provider application credentials.
- `EAN_ALLOW_SELF_SERVICE_SIGNUP=false`: keep disabled. Enable only in an isolated test environment after security approval.
- `AUTH_TRUST_HOST`: leave unset unless deployment runs behind a trusted reverse proxy and the platform requires it.

## OIDC callback registration
Local: `http://localhost:3000/api/auth/callback/ean-oidc`
Staging: `https://<approved-staging-host>/api/auth/callback/ean-oidc`

Use exact registered redirect URIs. Do not enable a provider until issuer metadata, MFA policy, allowed domains/tenants, logout behavior, and account lifecycle have been reviewed.

## Verification checklist
- [ ] Confirm the deployment points to the correct Neon branch and database.
- [ ] Confirm the web runtime uses `ean_app`, not `neondb_owner`.
- [ ] Confirm `/api/health/database` returns 200 without disclosing connection details.
- [ ] Confirm OIDC sign-in, callback, session expiry, and sign-out.
- [ ] Confirm unknown users are denied when invitation-only mode is active.
- [ ] Confirm the runtime role cannot set user status, academic IDs, verification decisions, or delete audit events.
- [ ] Test cross-user and cross-institution authorization at every protected API.
- [ ] Test backup/restore and migration rollback in a disposable test branch.
- [ ] Complete UAT and obtain release-owner approval.

## Release safety
No production schema migration, production credentials, production DNS, or production deployment is authorized by this runbook. Obtain separate written approval from the deployment owner after security, privacy/legal, operations, finance, and UAT sign-off.
