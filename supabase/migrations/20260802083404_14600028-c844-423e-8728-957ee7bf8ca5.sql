-- Submissions must only be created by the trusted server-side judge path.
drop policy if exists submissions_insert_own on public.submissions;
drop policy if exists submissions_update_own on public.submissions;
drop policy if exists submissions_delete_own on public.submissions;
revoke insert, update, delete on public.submissions from anon, authenticated;
grant all on public.submissions to service_role;