grant execute on function public.has_role(uuid, public.app_role) to authenticated;
grant execute on function public.is_active_member(uuid) to authenticated;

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