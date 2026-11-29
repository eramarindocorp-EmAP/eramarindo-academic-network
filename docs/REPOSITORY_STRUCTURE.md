# Repository Structure
- docs/: PRD, architecture, release checklist, OpenAPI contract
- src/app/: dashboard, layout, styles, API routes
- src/lib/: application configuration
- supabase/migrations/: database schema and RLS
- .env.example: public config placeholders and server-secret names

## Branch policy
main: release-ready baseline; development: active integration; staging: controlled UAT candidate; feature/*: isolated changes; hotfix/*: urgent reviewed changes.

## Pull request policy
At least one code review; CI checks required; security owner reviews sensitive changes; database migrations require DBA/security review; production promotion requires separate human approval.
