drop policy if exists "group_members_public_read" on public.group_members;
create policy "group_members_read_authenticated"
on public.group_members for select to authenticated
using (
  auth.uid() = user_id
  or exists (select 1 from public.group_members gm where gm.group_id = group_members.group_id and gm.user_id = auth.uid())
  or public.has_role(auth.uid(), 'admin')
);
revoke select on public.group_members from anon;

drop policy if exists "group_messages_public_read" on public.group_messages;
create policy "group_messages_read_authenticated"
on public.group_messages for select to authenticated
using (true);
revoke select on public.group_messages from anon;

drop policy if exists "submissions_public_read" on public.submissions;
create policy "submissions_read_own"
on public.submissions for select to authenticated
using (auth.uid() = user_id or public.has_role(auth.uid(), 'admin'));
revoke select on public.submissions from anon;

alter view public.leaderboard_stats set (security_invoker = false);

revoke select (is_suspended, suspended_reason) on public.profiles from anon, authenticated;
revoke update (is_suspended, suspended_reason) on public.profiles from anon, authenticated;

create or replace function public.admin_list_suspensions()
returns table (id uuid, is_suspended boolean, suspended_reason text)
language sql
stable
security definer
set search_path = public
as $$
  select p.id, p.is_suspended, p.suspended_reason
  from public.profiles p
  where public.has_role(auth.uid(), 'admin')
$$;

create or replace function public.admin_set_suspension(_user_id uuid, _suspended boolean, _reason text default '')
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.has_role(auth.uid(), 'admin') then
    raise exception 'not authorized';
  end if;
  update public.profiles
     set is_suspended = _suspended,
         suspended_reason = case when _suspended then coalesce(_reason, '') else '' end
   where id = _user_id;
end;
$$;

revoke all on function public.admin_list_suspensions() from public, anon;
revoke all on function public.admin_set_suspension(uuid, boolean, text) from public, anon;
grant execute on function public.admin_list_suspensions() to authenticated;
grant execute on function public.admin_set_suspension(uuid, boolean, text) to authenticated;