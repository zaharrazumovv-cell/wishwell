-- Wishwell database foundation (Supabase / PostgreSQL)
-- Run in Supabase SQL Editor on a NEW project. Review before production use.

create extension if not exists pgcrypto;

create type public.user_role as enum ('recipient', 'sponsor', 'admin');
create type public.need_category as enum ('Education', 'Creative', 'Essential', 'Community');
create type public.need_status as enum ('draft', 'pending_review', 'published', 'rejected', 'fulfilled', 'archived');
create type public.update_visibility as enum ('public', 'private');

create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 80),
  country text check (country is null or char_length(country) <= 80),
  bio text check (bio is null or char_length(bio) <= 500),
  role public.user_role not null default 'recipient',
  avatar_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- A new account gets a basic profile. The role is always recipient by default;
-- users cannot promote themselves to sponsor/admin through the public API.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, role)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), 'Wishwell member'),
    'recipient'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create table public.needs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 10 and 140),
  story text not null check (char_length(story) between 30 and 3000),
  item_description text not null check (char_length(item_description) between 5 and 240),
  category public.need_category not null,
  country text not null check (char_length(country) between 2 and 80),
  city text check (city is null or char_length(city) <= 80),
  target_amount numeric(12,2) not null check (target_amount > 0 and target_amount <= 1000000),
  currency char(3) not null default 'USD',
  cover_image_path text,
  status public.need_status not null default 'pending_review',
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  rejection_reason text check (rejection_reason is null or char_length(rejection_reason) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index needs_public_feed_idx on public.needs (created_at desc) where status = 'published';
create index needs_owner_idx on public.needs (owner_id, created_at desc);
create trigger needs_set_updated_at before update on public.needs
for each row execute procedure public.set_updated_at();

create table public.need_updates (
  id uuid primary key default gen_random_uuid(),
  need_id uuid not null references public.needs(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 5 and 2000),
  visibility public.update_visibility not null default 'public',
  created_at timestamptz not null default now()
);
create index need_updates_need_idx on public.need_updates (need_id, created_at desc);

-- This table is only a record of a future sponsorship/payment workflow.
-- No client is allowed to insert or update payment states or amounts.
create table public.sponsorships (
  id uuid primary key default gen_random_uuid(),
  need_id uuid not null references public.needs(id) on delete restrict,
  sponsor_id uuid not null references public.profiles(id) on delete restrict,
  amount numeric(12,2) not null check (amount > 0),
  currency char(3) not null default 'USD',
  platform_fee numeric(12,2) not null default 0 check (platform_fee >= 0),
  payment_status text not null default 'not_configured'
    check (payment_status in ('not_configured','pending','paid','refunded','failed')),
  provider_reference text,
  created_at timestamptz not null default now()
);
create index sponsorships_need_idx on public.sponsorships (need_id, created_at desc);

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Enable RLS on every exposed table.
alter table public.profiles enable row level security;
alter table public.needs enable row level security;
alter table public.need_updates enable row level security;
alter table public.sponsorships enable row level security;
alter table public.audit_logs enable row level security;

-- Profiles: public can see minimal profile data; only owner/admin can edit.
create policy "profiles are viewable" on public.profiles
for select using (true);
create policy "owner updates own profile" on public.profiles
for update using (auth.uid() = id or public.is_admin())
with check (auth.uid() = id or public.is_admin());

-- Prevent privilege escalation: role is not writable by normal authenticated users.
revoke update on public.profiles from authenticated;
grant update (display_name, country, bio, avatar_path) on public.profiles to authenticated;

-- Needs: public sees only published records. Owners see their own drafts/reviews.
create policy "published needs are public" on public.needs
for select using (status = 'published' or owner_id = auth.uid() or public.is_admin());
create policy "users create own needs" on public.needs
for insert to authenticated
with check (owner_id = auth.uid() and status in ('draft','pending_review'));
create policy "owners edit own unpublished needs" on public.needs
for update to authenticated
using (owner_id = auth.uid() and status in ('draft','pending_review'))
with check (owner_id = auth.uid() and status in ('draft','pending_review'));
create policy "admins manage needs" on public.needs
for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Owners can create updates for their needs. Public sees public updates only
-- when the parent need is published.
create policy "visible need updates" on public.need_updates
for select using (
  visibility = 'public' and exists (
    select 1 from public.needs n where n.id = need_id and n.status = 'published'
  )
  or author_id = auth.uid()
  or public.is_admin()
);
create policy "owners create updates" on public.need_updates
for insert to authenticated
with check (
  author_id = auth.uid() and exists (
    select 1 from public.needs n where n.id = need_id and n.owner_id = auth.uid()
  )
);

-- Sponsorship and audit data are intentionally closed to clients at MVP stage.
create policy "sponsor sees own sponsorship records" on public.sponsorships
for select to authenticated using (sponsor_id = auth.uid() or public.is_admin());
create policy "admins view audit logs" on public.audit_logs
for select to authenticated using (public.is_admin());

-- No direct client writes to financial or audit records.
revoke all on public.sponsorships from anon, authenticated;
grant select on public.sponsorships to authenticated;
revoke all on public.audit_logs from anon, authenticated;
grant select on public.audit_logs to authenticated;

-- Storage bucket for non-sensitive public cover images only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('need-covers', 'need-covers', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy "public reads need cover images" on storage.objects
for select using (bucket_id = 'need-covers');
create policy "users upload own need cover images" on storage.objects
for insert to authenticated
with check (bucket_id = 'need-covers' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "users update own need cover images" on storage.objects
for update to authenticated
using (bucket_id = 'need-covers' and (storage.foldername(name))[1] = auth.uid()::text)
with check (bucket_id = 'need-covers' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "users delete own need cover images" on storage.objects
for delete to authenticated
using (bucket_id = 'need-covers' and (storage.foldername(name))[1] = auth.uid()::text);

-- IMPORTANT:
-- 1) Set admin role only via Supabase service-role/admin tooling in app_metadata.
-- 2) Never expose service_role key in browser code.
-- 3) Do not store passports, bank details, medical records, or identity proofs
--    in the public need-covers bucket.
-- 4) The platform fee is not calculated/collected yet. It must be computed
--    server-side after legal and payment-provider review.


-- Security hardening (2026-12-03): keep the API on least-privilege column grants.
-- Public users may read only fields intended for published request pages.
revoke select on table public.needs from anon, authenticated;
grant select (
  id, owner_id, title, story, item_description, category, country, city,
  target_amount, currency, cover_image_path, status, created_at, updated_at
) on table public.needs to anon;
grant select (
  id, owner_id, title, story, item_description, category, country, city,
  target_amount, currency, cover_image_path, status, rejection_reason,
  created_at, updated_at
) on table public.needs to authenticated;

-- Clients may create requests and edit descriptive content, but not moderation fields.
revoke insert, update on table public.needs from anon, authenticated;
grant insert (
  owner_id, title, story, item_description, category, country, city,
  target_amount, currency, status, cover_image_path
) on table public.needs to authenticated;
grant update (
  title, story, item_description, category, country, city,
  target_amount, currency, cover_image_path
) on table public.needs to authenticated;

-- Fields used by public profile pages.
grant select (id, display_name, country, bio) on table public.profiles to anon, authenticated;

-- This helper only inspects the caller's JWT and does not require elevated privileges.
alter function public.is_admin() security invoker;
revoke execute on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- Account-creation trigger function is not a public RPC endpoint.
revoke execute on function public.handle_new_user() from public, anon, authenticated;


-- Saved requests for signed-in supporters. Bookmarks are not pledges,
-- payments, sponsorship records or evidence of completed support.
create table public.saved_needs (
  user_id uuid not null references public.profiles(id) on delete cascade,
  need_id uuid not null references public.needs(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, need_id)
);
create index saved_needs_need_idx on public.saved_needs (need_id);
alter table public.saved_needs enable row level security;

create policy "users view own saved needs" on public.saved_needs
for select to authenticated using (user_id = auth.uid());

create policy "users save published needs" on public.saved_needs
for insert to authenticated
with check (
  user_id = auth.uid()
  and exists (
    select 1 from public.needs n
    where n.id = need_id and n.status = 'published'
  )
);

create policy "users remove own saved needs" on public.saved_needs
for delete to authenticated using (user_id = auth.uid());

revoke all on table public.saved_needs from anon, authenticated;
grant select, insert, delete on table public.saved_needs to authenticated;
