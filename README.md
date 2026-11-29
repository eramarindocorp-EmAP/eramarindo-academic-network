# ERAMARINDO ACADEMIC NETWORK™ — MVP Starter

**Version:** 0.1.0 | **Domain:** eracademic.id | **Pilot:** 25 institutions  
**Environment:** Development / Staging only | **Email:** Managed provider strategy  
**Release control:** Human approval required before production deployment.

EAN is an academic identity and institutional collaboration platform. This MVP includes a responsive dashboard, health endpoint, PostgreSQL/Supabase schema with row-level security, and product/architecture/API documentation.

## Included
- Next.js App Router + TypeScript dashboard
- Product requirements and architecture documents
- OpenAPI 3.1 draft
- PostgreSQL migration with RLS
- Health endpoint, environment template, and release checklist

## Not yet activated
No live mailbox provisioning, production DNS, production deployment, government credential validation, payment processing, or real academic data. Dashboard figures are illustrative.

## Local setup
Use Node.js 22+. Copy .env.example to .env.local, run npm install, then npm run dev. Open http://localhost:3000.

Never expose service-role keys, email credentials, OIDC secrets, or signing keys in client-side code. Production is blocked pending product, legal/privacy, security, vendor, domain, pilot, finance, rollback, and explicit deployment approvals.
