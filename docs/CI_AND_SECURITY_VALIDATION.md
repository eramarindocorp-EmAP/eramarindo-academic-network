# CI and Security Validation

## Automated CI
The GitHub Actions workflow runs on pushes and pull requests targeting development or staging. It installs dependencies with Node.js 22, runs ESLint, and creates a Next.js production build. CI is a validation gate, not a production deployment workflow. There is no deployment job.

## Database security notes
- Authenticated users may create their own profile using only id, display_name, headline, and locale.
- Authenticated users may update only display_name, headline, and locale.
- academic_id, identity_status, and academic_status are not self-service writable.
- No client-side reviewer/admin decision policies are granted.
- Verification and audit mutations must be implemented through a trusted server-side authorization layer with audit logging.

## CI findings and remediation — 29 November 2026
- Dependency installation completed successfully on Node.js 22.
- The first lint run failed because the flat-config import omitted the explicit .js extension required by Node's ESM resolver.
- The package install log also reported 3 dependency advisories (2 high, 1 critical) and warned that the previous Next.js 15.5.6 release was vulnerable.
- Follow-up draft PR #3 updates Next.js and eslint-config-next to 15.5.29, React and React DOM to 19.1.10, and corrects the ESLint import path.
- The follow-up CI result has not yet been confirmed. Do not treat lint, build, or dependency audit as passed until a new run completes successfully.

## Manual validation still required
- Apply the migration to a disposable Supabase/PostgreSQL project.
- Test that user A cannot read or mutate user B's profile, memberships, or verification requests.
- Test that users cannot write academic_id or verification status during INSERT or UPDATE.
- Test institution visibility rules and reviewer authorization.
- Run a fresh dependency audit, secret scan, and security review.
- Confirm migration rollback and backup/restore procedure.

## Workflow correction
The npm cache option is intentionally omitted until a package lockfile is committed. The workflow uses npm install and remains build/test only.
