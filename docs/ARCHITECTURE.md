# System Architecture Specification — EAN MVP
**Version:** 0.2.0 | **Status:** Draft for architecture/security review

## Principles
Modular monolith; managed email; server-side authorization; least privilege; database role separation; auditability; data minimization; separate identity/academic/institutional verification; isolated environments; explicit human approval before production.

## Components
1. Web: Next.js App Router and TypeScript.
2. Identity: Auth.js (NextAuth v5, pinned beta.32) with a configurable generic OIDC provider using Authorization Code + PKCE; provider is disabled until issuer/client credentials are configured. MFA policy is enforced by the selected identity provider for privileged users.
3. API: Next.js route handlers; all database access is server-side.
4. Database: Neon managed PostgreSQL. No Supabase services or client SDK.
5. Evidence: private object storage, signed URLs, malware scanning.
6. Email: provider-neutral managed service adapter.
7. Future: Moodle/SCORM, research, publications, academic federation.
8. Observability: structured logs, metrics, tracing, audit events.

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
dev.eracademic.id is restricted development preview; staging.eracademic.id is restricted staging with synthetic/approved pilot data; eracademic.id is reserved for production and remains disconnected until release approval. Neon is provisioned for EAN in AWS Singapore (project `eramarindo-academic-network`, PostgreSQL 18). Branches `production`, `development`, and `staging` exist. Database `ean` exists on all three branches; the initial schema and least-privilege runtime grants are applied to `development` and `staging`. Production remains empty and reserved for a separately approved release. Vercel remains a hosting candidate, not provisioned. Managed email sandbox pending vendor approval.

## Security controls
Auth.js OIDC Authorization Code + PKCE; 8-hour JWT session; secure cookies; platform-safe host trust defaults (set AUTH_TRUST_HOST=true only behind a trusted reverse proxy); MFA policy at the identity provider; server-side authorization; least-privilege PostgreSQL roles; parameterized queries; rate limiting; private evidence storage; malware scanning; secrets manager/rotation; tamper-evident audit export; tested backup/restore; incident response.

## Managed email requirements
SPF/DKIM/DMARC; mailbox lifecycle API if real inboxes are promised; bounce/abuse handling; DPA/subprocessor transparency; export/termination; regional data-transfer assessment. Transactional email API is not equivalent to a hosted mailbox service.

## Initial objectives (not guarantees)
Availability 99.9%; pilot RPO 24 hours; RTO 8 hours; daily encrypted backups with restore testing.

## Release policy
Development uses synthetic data. Staging uses restricted approved data and separate secrets. Production requires legal/privacy, security, operations, finance, product owner, and deployment owner approvals.
