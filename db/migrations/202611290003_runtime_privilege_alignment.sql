-- EAN runtime privilege alignment.
-- Apply only to Development and Staging after reviewing the current runtime paths.
-- This migration removes legacy/broad ean_app grants and restores only the
-- privileges required by the current sign-in and account-provisioning flow.
-- Production is intentionally excluded from the deployment runbook.

begin;

-- Remove table-level privileges from all EAN application tables.
revoke all privileges on table
  public.ean_users,
  public.ean_profiles,
  public.ean_institutions,
  public.ean_memberships,
  public.ean_verification_requests,
  public.ean_audit_events
from ean_app;

-- Remove known column-level grants that may have been applied separately.
revoke insert (oidc_issuer, oidc_subject, email, email_verified, display_name, locale)
  on public.ean_users from ean_app;
revoke update (display_name, locale)
  on public.ean_users from ean_app;
revoke insert (user_id, academic_id, headline, identity_status, academic_status)
  on public.ean_profiles from ean_app;
revoke update (headline)
  on public.ean_profiles from ean_app;
revoke insert (user_id, institution_id, role)
  on public.ean_memberships from ean_app;
revoke insert (user_id, institution_id, claim_type, evidence_reference)
  on public.ean_verification_requests from ean_app;
revoke insert (actor_id, action, target_type, target_id, metadata)
  on public.ean_audit_events from ean_app;

-- Current application needs only account lookup and controlled onboarding.
grant select on public.ean_users, public.ean_profiles to ean_app;
grant insert (oidc_issuer, oidc_subject, email, email_verified, display_name, locale)
  on public.ean_users to ean_app;
grant insert (user_id)
  on public.ean_profiles to ean_app;

commit;
