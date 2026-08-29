alter view public.leaderboard_stats set (security_invoker = true);

drop function if exists public.admin_list_suspensions();
drop function if exists public.admin_set_suspension(uuid, boolean, text);

revoke execute on function public.has_role(uuid, public.app_role) from authenticated, anon, public;
revoke execute on function public.is_active_member(uuid) from authenticated, anon, public;