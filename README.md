# ERAMARINDO ACADEMIC NETWORK™ — MVP Starter

**Version:** 0.2.0 | **Domain:** eracademic.id | **Pilot:** 25 institutions  
**Environment:** Development / Staging only | **Database:** Neon PostgreSQL  
**Release control:** Human approval required before production deployment.

EAN is an academic identity and institutional collaboration platform. This MVP includes a responsive dashboard, health endpoint, PostgreSQL schema, and product/architecture/API documentation.

## Included
- Next.js App Router + TypeScript dashboard
- Product requirements and architecture documents
- OpenAPI 3.1 draft
- PostgreSQL migration designed for Neon
- Health endpoint, environment template, and release checklist

## Platform choices
- Database: Neon managed PostgreSQL
- Identity: external OIDC provider (selection pending)
- Hosting: Vercel candidate (not provisioned)
- Email: managed provider selection pending

## Local setup
Use Node.js 22+. Copy .env.example to .env.local, populate server-only settings, run npm install, then npm run dev. Open http://localhost:3000.

Never expose database, email, OIDC, storage, or signing credentials in client-side code. Production is blocked pending product, legal/privacy, security, vendor, domain, pilot, finance, rollback, and explicit deployment approvals.

## Not yet activated
Neon PostgreSQL is provisioned in AWS Singapore with `production`, `development`, and `staging` branches. The initial EAN schema is applied to `development` only; staging and production are not released. No live mailbox provisioning, production DNS, production deployment, government credential validation, payment processing, or real academic data. Dashboard figures are illustrative.
