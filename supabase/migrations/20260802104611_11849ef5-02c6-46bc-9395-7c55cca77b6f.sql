
-- 1) group_messages: only members (or admins) can read
DROP POLICY IF EXISTS "group_messages_read_authenticated" ON public.group_messages;
CREATE POLICY "group_messages_read_members" ON public.group_messages
FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.group_members gm
    WHERE gm.group_id = group_messages.group_id AND gm.user_id = auth.uid()
  )
  OR public.has_role(auth.uid(), 'admin')
);

-- insert must also be a member
DROP POLICY IF EXISTS "group_messages_insert_own" ON public.group_messages;
CREATE POLICY "group_messages_insert_member" ON public.group_messages
FOR INSERT TO authenticated
WITH CHECK (
  auth.uid() = user_id
  AND EXISTS (
    SELECT 1 FROM public.group_members gm
    WHERE gm.group_id = group_messages.group_id AND gm.user_id = auth.uid()
  )
);

-- 2) profiles: hide moderation columns via column-level grants
REVOKE SELECT ON public.profiles FROM anon, authenticated;
GRANT SELECT (id, username, display_name, bio, company, avatar_url, created_at,
              linkedin_url, headline, skills, experience_level, target_companies)
  ON public.profiles TO anon, authenticated;
REVOKE UPDATE ON public.profiles FROM authenticated;
GRANT UPDATE (username, display_name, bio, company, avatar_url,
              linkedin_url, headline, skills, experience_level, target_companies)
  ON public.profiles TO authenticated;
GRANT INSERT ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
