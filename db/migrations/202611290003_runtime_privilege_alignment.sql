-- EAN runtime privilege alignment.
-- Apply only to Development and Staging after reviewing the current runtime paths.
-- Revoke all table-level and column-level ean_app grants, then restore only
-- the exact privileges required by the current sign-in/account-provisioning code.
-- Tested on an isolated Neon branch before any shared-branch application.
-- Production is intentionally excluded from the deployment runbook.

begin;

revoke all privileges on table
  public.ean_users,
  public.ean_profiles,
  public.ean_institutions,
  public.ean_memberships,
  public.ean_verification_requests,
  public.ean_audit_events
from ean_app;

revoke all privileges (id, oidc_issuer, oidc_subject, email, email_verified, display_name, locale, status, created_at, updated_at)
  on table public.ean_users from ean_app;
revoke all privileges (user_id, academic_id, headline, identity_status, academic_status, created_at, updated_at)
  on table public.ean_profiles from ean_app;
revoke all privileges (id, name, institution_type, legal_identifier, verification_status, website, created_at, updated_at)
  on table public.ean_institutions from ean_app;
revoke all privileges (id, user_id, institution_id, role, status, created_at)
  on table public.ean_memberships from ean_app;
revoke all privileges (id, user_id, institution_id, claim_type, evidence_reference, status, reviewer_id, decision_reason, decided_at, created_at)
  on table public.ean_verification_requests from ean_app;
revoke all privileges (id, actor_id, action, target_type, target_id, metadata, created_at)
  on table public.ean_audit_events from ean_app;

-- Account lookup reads only the exact columns used by the server query.
grant select (id, oidc_issuer, oidc_subject, email, display_name, status)
  on public.ean_users to ean_app;

-- ON CONFLICT (oidc_issuer, oidc_subject) requires SELECT on the conflict key.
grant insert (oidc_issuer, oidc_subject, email, email_verified, display_name, locale)
  on public.ean_users to ean_app;

-- Profile upsert uses ON CONFLICT (user_id), so only that key is readable.
-- Academic attributes remain inaccessible to the runtime role.
grant select (user_id), insert (user_id)
  on public.ean_profiles to ean_app;

commit;
