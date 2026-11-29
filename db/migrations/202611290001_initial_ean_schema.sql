-- EAN MVP PostgreSQL schema for Neon.
-- Authentication is handled by an external OIDC provider; no Supabase dependencies.
begin;

create extension if not exists pgcrypto;

create type public.ean_institution_type as enum
  ('school','university','polytechnic','research_institute','other');
create type public.ean_verification_status as enum
  ('pending','verified','rejected','suspended');
create type public.ean_claim_type as enum
  ('educator','lecturer','student','researcher','academic_staff','professor');

create table public.ean_users (
  id uuid primary key default gen_random_uuid(),
  oidc_issuer text not null,
  oidc_subject text not null,
  email text not null,
  email_verified boolean not null default false,
  display_name text not null default '',
  locale text not null default 'id',
  status text not null default 'active'
    check (status in ('active','suspended','deactivated')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (oidc_issuer, oidc_subject),
);

create unique index ean_users_email_lower_idx on public.ean_users (lower(email));

create table public.ean_profiles (
  user_id uuid primary key references public.ean_users(id) on delete cascade,
  academic_id text unique,
  headline text not null default '',
  identity_status text not null default 'unverified'
    check (identity_status in ('unverified','identity_verified')),
  academic_status text not null default 'unverified'
    check (academic_status in ('unverified','pending','verified','expired','suspended','revoked')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.ean_institutions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  institution_type public.ean_institution_type not null,
  legal_identifier text unique,
  verification_status public.ean_verification_status not null default 'pending',
  website text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.ean_memberships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.ean_users(id) on delete cascade,
  institution_id uuid not null references public.ean_institutions(id),
  role public.ean_claim_type not null,
  status text not null default 'pending'
    check (status in ('pending','active','rejected','ended')),
  created_at timestamptz not null default now(),
  unique(user_id,institution_id,role)
);

create table public.ean_verification_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.ean_users(id) on delete cascade,
  institution_id uuid not null references public.ean_institutions(id),
  claim_type public.ean_claim_type not null,
  evidence_reference text not null,
  status text not null default 'pending'
    check (status in ('pending','approved','rejected','needs_information')),
  reviewer_id uuid references public.ean_users(id),
  decision_reason text,
  decided_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.ean_audit_events (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.ean_users(id),
  action text not null,
  target_type text not null,
  target_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index ean_memberships_user_idx on public.ean_memberships(user_id);
create index ean_memberships_institution_idx on public.ean_memberships(institution_id);
create index ean_verification_user_idx on public.ean_verification_requests(user_id);
create index ean_verification_status_idx on public.ean_verification_requests(status);
create index ean_audit_actor_created_idx on public.ean_audit_events(actor_id,created_at desc);

create or replace function public.ean_set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger ean_users_updated_at before update on public.ean_users
  for each row execute function public.ean_set_updated_at();
create trigger ean_profiles_updated_at before update on public.ean_profiles
  for each row execute function public.ean_set_updated_at();
create trigger ean_institutions_updated_at before update on public.ean_institutions
  for each row execute function public.ean_set_updated_at();

-- Access is granted only to a dedicated runtime role by deployment operations.
-- Do not expose database credentials to the browser. All access is server-side.
commit;
