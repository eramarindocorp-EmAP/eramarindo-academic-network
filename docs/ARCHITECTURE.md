# System Architecture Specification — EAN MVP
**Version:** 0.2.0 | **Status:** Draft for architecture/security review

## Principles
Modular monolith; managed email; server-side authorization; least privilege; database role separation; auditability; data minimization; separate identity/academic/institutional verification; isolated environments; explicit human approval before production.

## Components
1. Web: Next.js App Router and TypeScript.
2. Identity: Auth.js (NextAuth v5, pinned beta.32) with the built-in Google OIDC provider, Authorization Code + PKCE, and eight-hour JWT sessions. The provider is disabled until environment-specific credentials, an Auth.js secret, and the approved Workspace hosted domain are configured.
3. API: Next.js route handlers; all database access is server-side.
4. Database: Neon managed PostgreSQL. No Supabase services or client SDK.
5. Evidence: private object storage, signed URLs, malware scanning.
6. Email: provider-neutral managed service adapter.
7. Future: Moodle/SCORM, research, publications, academic federation.
8. Observability: structured logs, metrics, tracing, audit events.

## Google Workspace identity controls
- Provider: Google OIDC issuer `https://accounts.google.com`, Auth.js provider ID `google`.
- Callback path: `/api/auth/callback/google`.
- Development and Staging use separate OAuth web clients, client secrets, and Auth.js secrets.
- `AUTH_GOOGLE_HD` contains the approved Workspace primary domain, without an `@`.
- The authorization `hd` parameter is a user-interface hint only. The server validates Google's signed `hd` claim against `AUTH_GOOGLE_HD`; the claim must match exactly.
- The server also requires `email_verified === true`. A personal Google account, unverified email, missing hosted-domain claim, or mismatched Workspace domain is denied.
- Google Workspace administrator approval, OAuth consent configuration, and MFA/2-step verification policy remain under the organization's Google Workspace administration.
- Invitation-only EAN provisioning remains enabled. Google sign-in does not itself grant EAN membership or academic verification.

## Database and authorization
- Neon PostgreSQL is the system of record.
- OIDC issuer + subject map to an internal immutable EAN user UUID. Onboarding is invitation-only by default; self-service account creation is disabled unless explicitly enabled for an isolated test environment.
- Browser requests never connect directly to PostgreSQL.
- A dedicated application runtime role receives only required table/column privileges; migration owner credentials are never used by the web runtime.
- Authorization is enforced in trusted server handlers and service modules on every request, with institution-scoped role checks and audit events.
- Use parameterized SQL, input validation, transaction boundaries, rate limiting, and secure session cookies.
- Separate migration credentials from runtime credentials; rotate secrets and restrict network access where supported.
- Database grants are defense-in-depth, not a substitute for server-side authorization.
- No Supabase Auth, Supabase RLS, Supabase URL, or Supabase service-role key.

## Trust boundaries
Browser is untrusted. Public configuration only in browser bundles. Database, OIDC, email, storage and signing secrets stay server-side. Verification decisions require trusted staff roles, institution scope, and audit logs. Evidence files are private. Institution administrators cannot inspect mailbox content.

## Planned topology
Development and Staging are isolated non-production environments with synthetic/approved test data and separate secrets. The production domain `eracademic.id` remains disconnected until release approval. Neon is provisioned for EAN in AWS Singapore (project `eramarindo-academic-network`, PostgreSQL 18). Branches `production`, `development`, and `staging` exist. Database `ean` exists on all three branches; the initial schema and least-privilege runtime grants are applied to `development` and `staging`. Production remains empty and reserved for a separately approved release. Vercel remains unprovisioned. Managed email sandbox pending vendor approval.

## Security controls
Auth.js Google OIDC Authorization Code + PKCE; verified email and signed Workspace-domain claim checks; eight-hour JWT session; secure cookies; host trust only behind a trusted reverse proxy; MFA policy at Google Workspace; server-side authorization; least-privilege PostgreSQL roles; parameterized queries; rate limiting; private evidence storage; malware scanning; secrets manager/rotation; tamper-evident audit export; tested backup/restore; incident response.

## Managed email requirements
SPF/DKIM/DMARC; mailbox lifecycle API if real inboxes are promised; bounce/abuse handling; DPA/subprocessor transparency; export/termination; regional data-transfer assessment. Transactional email API is not equivalent to a hosted mailbox service.

## Initial objectives (not guarantees)
Availability 99.9%; pilot RPO 24 hours; RTO 8 hours; daily encrypted backups with restore testing.

## Release policy
Development uses synthetic data. Staging uses restricted approved data and separate secrets. Production requires legal/privacy, security, operations, finance, product owner, and deployment owner approvals.
