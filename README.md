# ERAMARINDO ACADEMIC NETWORK™ — MVP Starter

**Version:** 0.2.0 | **Domain:** eracademic.id | **Pilot:** 25 institutions  
**Environment:** Development / Staging only | **Database:** Neon PostgreSQL  
**Identity:** Google Workspace OIDC via Auth.js  
**Release control:** Human approval required before production deployment.

EAN is an academic identity and institutional collaboration platform. This MVP includes a responsive dashboard, health endpoint, PostgreSQL schema, and product/architecture/API documentation.

## Included
- Next.js App Router + TypeScript dashboard
- Auth.js Google sign-in integration scaffold
- Product requirements and architecture documents
- OpenAPI 3.1 draft
- PostgreSQL migration designed for Neon
- Health endpoint, environment template, and release checklist

## Platform choices
- Database: Neon managed PostgreSQL
- Identity: Google Workspace OIDC via Auth.js
- Hosting: Vercel not yet provisioned
- Email: managed provider selection pending

## Local setup
Use Node.js 22+. Copy `.env.example` to `.env.local`, populate the server-only settings, run `npm install`, then `npm run dev`. Open http://localhost:3000.

Google sign-in requires `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `AUTH_GOOGLE_HD`, and a unique `AUTH_SECRET`. The local callback URI is `http://localhost:3000/api/auth/callback/google`. See `docs/NEON_DEPLOYMENT_RUNBOOK.md` for Google Cloud Console setup and separate Development/Staging credentials. Sign-in fails closed if the signed Google hosted-domain claim does not match `AUTH_GOOGLE_HD`.

Never expose database, email, OIDC, storage, or signing credentials in client-side code. Production is blocked pending product, legal/privacy, security, vendor, domain, pilot, finance, rollback, and explicit deployment approvals.

## Not yet activated
Neon PostgreSQL is provisioned in AWS Singapore with `production`, `development`, and `staging` branches. The initial EAN schema and least-privilege runtime grants are applied to `development` and `staging`; production remains empty and disconnected. Google OAuth credentials and a Workspace domain are not yet supplied, so real sign-in has not been tested. No live mailbox provisioning, production DNS, production deployment, government credential validation, payment processing, or real academic data. Dashboard figures are illustrative.
