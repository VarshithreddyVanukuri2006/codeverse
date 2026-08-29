revoke select on public.profiles from anon, authenticated;
grant select (id, username, display_name, bio, company, avatar_url, created_at, linkedin_url, headline, skills, experience_level, target_companies)
  on public.profiles to anon, authenticated;
revoke update on public.profiles from anon, authenticated;
grant update (username, display_name, bio, company, avatar_url, linkedin_url, headline, skills, experience_level, target_companies)
  on public.profiles to authenticated;
grant all on public.profiles to service_role;