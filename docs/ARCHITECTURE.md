# System Architecture Specification — EAN MVP
**Version:** 0.1.0 | **Status:** Draft for architecture/security review

## Principles
Modular monolith; managed email; server-side authorization; least privilege; RLS; auditability; data minimization; separate identity/academic/institutional verification; isolated environments; explicit human approval before production.

## Components
1. Web: Next.js App Router and responsive UI.
2. Identity: OIDC, MFA, secure sessions (provider TBD).
3. API: Next.js route handlers initially.
4. Database: PostgreSQL/Supabase with RLS.
5. Evidence: private object storage, signed URLs, malware scanning.
6. Email: provider-neutral managed service adapter.
7. Future: Moodle/SCORM, research, publications, academic federation.
8. Observability: structured logs, metrics, tracing, audit events.

## Trust boundaries
Browser is untrusted. Public configuration only in browser bundles. Service-role keys/provider secrets stay server-side. Verification decisions require trusted staff roles, institution scope, and audit logs. Evidence files are private. Institution administrators cannot inspect mailbox content.

## Planned topology
dev.eracademic.id is restricted development preview; staging.eracademic.id is restricted staging with synthetic/approved pilot data; eracademic.id is reserved for production and remains disconnected until release approval. Vercel and isolated Supabase staging are candidates, not provisioned. Managed email sandbox pending vendor approval.

## Security controls
OIDC Authorization Code + PKCE; MFA for privileged users; secure cookies; RLS; server-side validation; rate limiting; private evidence storage; malware scanning; secrets manager/rotation; tamper-evident audit export; tested backup/restore; incident response.

## Managed email requirements
SPF/DKIM/DMARC; mailbox lifecycle API if real inboxes are promised; bounce/abuse handling; DPA/subprocessor transparency; export/termination; regional data-transfer assessment. Transactional email API is not equivalent to a hosted mailbox service.

## Initial objectives (not guarantees)
Availability 99.9%; pilot RPO 24 hours; RTO 8 hours; daily encrypted backups with restore testing.

## Release policy
Development uses synthetic data. Staging uses restricted approved data and separate secrets. Production requires legal/privacy, security, operations, finance, product owner, and deployment owner approvals.
