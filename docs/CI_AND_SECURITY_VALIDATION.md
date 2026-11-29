# CI and Security Validation

## Automated CI
The GitHub Actions workflow runs on pushes and pull requests targeting development or staging. It installs dependencies with Node.js 22, runs ESLint, and creates a Next.js production build. CI is a validation gate, not a production deployment workflow.

## Database security notes
- Authenticated users may create their own profile using only id, display_name, headline, and locale.
- Authenticated users may update only display_name, headline, and locale.
- academic_id, identity_status, and academic_status are not self-service writable.
- No client-side reviewer/admin decision policies are granted.
- Verification and audit mutations must be implemented through a trusted server-side authorization layer with audit logging.

## Manual validation still required
- Apply the migration to a disposable Supabase/PostgreSQL project.
- Test that user A cannot read or mutate user B's profile, memberships, or verification requests.
- Test that users cannot write academic_id or verification status during INSERT or UPDATE.
- Test institution visibility rules and reviewer authorization.
- Run dependency audit, secret scan, and security review.
- Confirm migration rollback and backup/restore procedure.

## Current limitation
The repository has not yet completed an npm install, lint, build, Supabase migration test, or penetration test. GitHub Actions will provide the first reproducible CI result after the workflow is pushed.


## Workflow correction
The npm cache option is intentionally omitted until a package lockfile is committed. This prevents setup-node from failing before dependency installation. The workflow remains build/test only and has no deployment job.
