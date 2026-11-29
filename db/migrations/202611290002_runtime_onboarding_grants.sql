-- EAN runtime onboarding grants.
-- Apply only to development and staging. Production remains intentionally empty.
-- This permits the server-only ean_app role to provision limited identity/profile
-- fields. It cannot set account status, academic IDs, verification state, or approvals.
begin;

grant insert (oidc_issuer, oidc_subject, email, email_verified, display_name, locale)
  on public.ean_users to ean_app;

grant insert (user_id)
  on public.ean_profiles to ean_app;

commit;
