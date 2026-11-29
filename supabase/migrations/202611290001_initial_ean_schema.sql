-- EAN MVP schema. Review before applying to any shared database.
create extension if not exists pgcrypto;
create type public.ean_institution_type as enum ('school','university','polytechnic','research_institute','other');
create type public.ean_verification_status as enum ('pending','verified','rejected','suspended');
create type public.ean_claim_type as enum ('educator','lecturer','student','researcher','academic_staff','professor');

create table public.ean_profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 display_name text not null default '', academic_id text unique,
 headline text not null default '', locale text not null default 'id',
 identity_status text not null default 'unverified' check(identity_status in ('unverified','identity_verified')),
 academic_status text not null default 'unverified' check(academic_status in ('unverified','pending','verified','expired','suspended','revoked')),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.ean_institutions (
 id uuid primary key default gen_random_uuid(), name text not null,
 institution_type public.ean_institution_type not null,
 legal_identifier text, verification_status public.ean_verification_status not null default 'pending',
 website text, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.ean_memberships (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references public.ean_profiles(id) on delete cascade,
 institution_id uuid not null references public.ean_institutions(id) on delete cascade,
 role public.ean_claim_type not null, status text not null default 'pending' check(status in ('pending','active','rejected','ended')),
 created_at timestamptz not null default now(), unique(user_id,institution_id,role)
);
create table public.ean_verification_requests (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references public.ean_profiles(id) on delete cascade,
 institution_id uuid not null references public.ean_institutions(id), claim_type public.ean_claim_type not null,
 evidence_reference text not null, status text not null default 'pending' check(status in ('pending','approved','rejected','needs_information')),
 reviewer_id uuid references public.ean_profiles(id), decision_reason text, decided_at timestamptz, created_at timestamptz not null default now()
);
create table public.ean_audit_events (
 id uuid primary key default gen_random_uuid(), actor_id uuid references public.ean_profiles(id),
 action text not null, target_type text not null, target_id uuid, metadata jsonb not null default '{}'::jsonb, created_at timestamptz not null default now()
);
create index ean_memberships_user_idx on public.ean_memberships(user_id);
create index ean_memberships_institution_idx on public.ean_memberships(institution_id);
create index ean_verification_user_idx on public.ean_verification_requests(user_id);
create index ean_verification_status_idx on public.ean_verification_requests(status);
create or replace function public.ean_set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at=now(); return new; end; $$;
create trigger ean_profiles_updated_at before update on public.ean_profiles for each row execute function public.ean_set_updated_at();
create trigger ean_institutions_updated_at before update on public.ean_institutions for each row execute function public.ean_set_updated_at();

alter table public.ean_profiles enable row level security;
alter table public.ean_institutions enable row level security;
alter table public.ean_memberships enable row level security;
alter table public.ean_verification_requests enable row level security;
alter table public.ean_audit_events enable row level security;

create policy "profiles read own" on public.ean_profiles for select to authenticated using(id=auth.uid());
create policy "profiles insert own" on public.ean_profiles for insert to authenticated with check(id=auth.uid());
-- Restrict self-service profile creation to non-authoritative fields only.
revoke insert on public.ean_profiles from authenticated;
grant insert (id, display_name, headline, locale) on public.ean_profiles to authenticated;
create policy "profiles update own" on public.ean_profiles for update to authenticated using(id=auth.uid()) with check(id=auth.uid());
revoke update on public.ean_profiles from authenticated;
grant update(display_name,headline,locale) on public.ean_profiles to authenticated;
create policy "verified institutions public read" on public.ean_institutions for select to anon,authenticated using(verification_status='verified');
create policy "memberships read own" on public.ean_memberships for select to authenticated using(user_id=auth.uid());
create policy "verification read own" on public.ean_verification_requests for select to authenticated using(user_id=auth.uid());
create policy "verification create own" on public.ean_verification_requests for insert to authenticated with check(user_id=auth.uid());
-- Members can submit claims, but cannot self-approve or assign reviewers/status.
revoke insert on public.ean_verification_requests from authenticated;
grant insert (user_id, institution_id, claim_type, evidence_reference) on public.ean_verification_requests to authenticated;
create policy "audit read own actor" on public.ean_audit_events for select to authenticated using(actor_id=auth.uid());
-- No client-side reviewer/admin policies. Privileged actions require a trusted server.
