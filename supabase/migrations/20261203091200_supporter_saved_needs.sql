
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
