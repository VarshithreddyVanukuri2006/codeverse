-- Replace the blanket public-read policy with explicit role-scoped read access
DROP POLICY IF EXISTS "profiles_public_read" ON public.profiles;

CREATE POLICY "profiles_read_safe_columns"
ON public.profiles
FOR SELECT
TO anon, authenticated
USING (true);

-- Column-level lockdown: moderation fields are never selectable by regular roles
REVOKE ALL ON public.profiles FROM anon, authenticated;

GRANT SELECT (
  id, username, display_name, bio, company, avatar_url, created_at,
  linkedin_url, headline, skills, experience_level, target_companies
) ON public.profiles TO anon, authenticated;

GRANT INSERT (
  id, username, display_name, bio, company, avatar_url,
  linkedin_url, headline, skills, experience_level, target_companies
) ON public.profiles TO authenticated;

GRANT UPDATE (
  username, display_name, bio, company, avatar_url,
  linkedin_url, headline, skills, experience_level, target_companies
) ON public.profiles TO authenticated;

GRANT ALL ON public.profiles TO service_role;

-- Safe public projection with no moderation fields at all
CREATE OR REPLACE VIEW public.public_profiles
WITH (security_invoker = true) AS
SELECT
  id, username, display_name, bio, company, avatar_url, created_at,
  linkedin_url, headline, skills, experience_level, target_companies
FROM public.profiles;

GRANT SELECT ON public.public_profiles TO anon, authenticated;
GRANT ALL ON public.public_profiles TO service_role;