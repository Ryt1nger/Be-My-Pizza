-- Apply only to the dedicated Be My Pizza database after infrastructure approval.
begin;
create table if not exists public.customer_profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 display_name text not null default '' check (char_length(display_name)<=80),
 address text not null default '' check (char_length(address)<=250)
);
alter table public.customer_profiles enable row level security;
revoke all on public.customer_profiles from public,anon,authenticated;
grant select,insert,update on public.customer_profiles to authenticated;
create policy "customer_select_own" on public.customer_profiles for select to authenticated using ((select auth.uid())=user_id);
create policy "customer_insert_own" on public.customer_profiles for insert to authenticated with check ((select auth.uid())=user_id);
create policy "customer_update_own" on public.customer_profiles for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
commit;
