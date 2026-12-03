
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
