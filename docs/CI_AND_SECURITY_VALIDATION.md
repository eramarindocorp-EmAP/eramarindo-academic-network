# CI and Security Validation

## Automated CI
GitHub Actions runs on pushes and pull requests targeting development or staging. It installs dependencies with Node.js 22, runs `npm audit --audit-level=high`, ESLint, and a Next.js production build. CI is a validation gate only; there is no deployment job.

## Database security model
- Neon PostgreSQL is accessed only from trusted server-side application code.
- The browser never receives a PostgreSQL connection string or connects directly to the database.
- OIDC issuer and subject map to an internal EAN user UUID.
- Each API request must enforce user status, institution scope, and role authorization on the server.
- A dedicated runtime database role must receive least-privilege grants; the migration owner role is never used by the application.
- Verification status, academic identifiers, reviewer assignments, and decisions can only be changed through authorized server workflows with audit logging.
- No Supabase Auth, Supabase RLS, or Supabase client SDK is used.

## CI findings and remediation — 29 November 2026
- A previous install completed on Node.js 22 but lint failed because the flat-config import omitted an explicit `.js` extension.
- A subsequent run cleared dependency audit (0 vulnerabilities) but lint failed because the legacy Next.js shareable config uses `extends`, which ESLint 9 flat config rejects. The configuration now uses `FlatCompat` to translate the Next.js Core Web Vitals preset; a new CI run must confirm lint and build.
- That run reported 2 dependency advisories (1 moderate, 1 high) in transitive PostCSS. The project now overrides PostCSS to patched 8.5.34; the next CI run must confirm the advisory is cleared. The workflow runs `npm audit --audit-level=high` as an explicit gate.
- Next.js and React packages were upgraded to patched maintenance releases. The latest lint, audit, and build result remains pending a fresh workflow run.

## Manual validation still required
- Provision an isolated Neon development/staging project.
- Apply the PostgreSQL migration and verify every table, index, and trigger.
- Create separate migration-owner and runtime database roles with least-privilege grants.
- Test cross-user isolation, institution-level role boundaries, and reviewer authorization at the API layer.
- Test that users cannot self-assign academic IDs, verification status, or reviewer decisions.
- Run secret scanning, dependency review, security review, and backup/restore testing.
- Confirm migration rollback and incident response procedures.

## Release control
Development uses synthetic data. Staging uses restricted approved data and separate secrets. Production deployment remains blocked pending security, legal/privacy, operations, finance, product-owner, and explicit deployment-owner approval.
