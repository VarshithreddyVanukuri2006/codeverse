CREATE TABLE IF NOT EXISTS public.profile_moderation (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  is_suspended boolean NOT NULL DEFAULT false,
  suspended_reason text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT ALL ON public.profile_moderation TO service_role;

ALTER TABLE public.profile_moderation ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins manage moderation records" ON public.profile_moderation;
CREATE POLICY "Admins manage moderation records"
  ON public.profile_moderation FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

DROP TRIGGER IF EXISTS update_profile_moderation_updated_at ON public.profile_moderation;
CREATE TRIGGER update_profile_moderation_updated_at
  BEFORE UPDATE ON public.profile_moderation
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.profile_moderation (user_id, is_suspended, suspended_reason)
SELECT id, is_suspended, suspended_reason FROM public.profiles
ON CONFLICT (user_id) DO NOTHING;

DROP VIEW IF EXISTS public.public_profiles;

ALTER TABLE public.profiles
  DROP COLUMN IF EXISTS is_suspended,
  DROP COLUMN IF EXISTS suspended_reason;

CREATE OR REPLACE VIEW public.public_profiles
WITH (security_invoker = true) AS
SELECT id, username, display_name, bio, company, avatar_url, linkedin_url,
       headline, skills, experience_level, target_companies, created_at
FROM public.profiles;

GRANT SELECT ON public.public_profiles TO anon, authenticated;
GRANT ALL ON public.public_profiles TO service_role;

CREATE OR REPLACE FUNCTION public.is_active_member(_user_id uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT NOT COALESCE((SELECT is_suspended FROM public.profile_moderation WHERE user_id = _user_id), false)
$$;

CREATE OR REPLACE FUNCTION public.admin_list_suspensions()
RETURNS TABLE(id uuid, is_suspended boolean, suspended_reason text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT p.id,
         COALESCE(m.is_suspended, false),
         COALESCE(m.suspended_reason, '')
  FROM public.profiles p
  LEFT JOIN public.profile_moderation m ON m.user_id = p.id
  WHERE public.has_role(auth.uid(), 'admin')
$$;

CREATE OR REPLACE FUNCTION public.admin_set_suspension(_user_id uuid, _suspended boolean, _reason text DEFAULT ''::text)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
begin
  if not public.has_role(auth.uid(), 'admin') then
    raise exception 'not authorized';
  end if;
  insert into public.profile_moderation (user_id, is_suspended, suspended_reason)
  values (_user_id, _suspended, case when _suspended then coalesce(_reason, '') else '' end)
  on conflict (user_id) do update
    set is_suspended = excluded.is_suspended,
        suspended_reason = excluded.suspended_reason,
        updated_at = now();
end;
$$;

REVOKE EXECUTE ON FUNCTION public.is_active_member(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.is_active_member(uuid) TO authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.admin_list_suspensions() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_suspensions() TO authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.admin_set_suspension(uuid, boolean, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_suspension(uuid, boolean, text) TO authenticated, service_role;