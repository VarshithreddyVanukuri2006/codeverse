-- PROFILES
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL DEFAULT '',
  bio TEXT NOT NULL DEFAULT '',
  company TEXT NOT NULL DEFAULT '',
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.profiles TO anon;
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles_public_read" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, username, display_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'username', split_part(NEW.email, '@', 1)) || '_' || substr(NEW.id::text, 1, 4),
    COALESCE(NEW.raw_user_meta_data ->> 'display_name', split_part(NEW.email, '@', 1))
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- SUBMISSIONS
CREATE TABLE public.submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  problem_slug TEXT NOT NULL,
  problem_title TEXT NOT NULL DEFAULT '',
  difficulty TEXT NOT NULL DEFAULT 'Easy',
  language TEXT NOT NULL DEFAULT 'python',
  code TEXT NOT NULL DEFAULT '',
  verdict TEXT NOT NULL DEFAULT 'Pending',
  score INTEGER NOT NULL DEFAULT 0,
  points INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.submissions TO anon;
GRANT SELECT, INSERT, DELETE ON public.submissions TO authenticated;
GRANT ALL ON public.submissions TO service_role;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "submissions_public_read" ON public.submissions FOR SELECT USING (true);
CREATE POLICY "submissions_insert_own" ON public.submissions FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "submissions_delete_own" ON public.submissions FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE INDEX submissions_user_idx ON public.submissions (user_id);

CREATE VIEW public.leaderboard_stats
WITH (security_invoker = true) AS
SELECT
  p.id AS user_id,
  p.username,
  p.display_name,
  p.company,
  p.avatar_url,
  COALESCE(SUM(DISTINCT_POINTS.points), 0)::int AS points,
  COUNT(DISTINCT_POINTS.problem_slug)::int AS solved,
  COUNT(DISTINCT_POINTS.problem_slug) FILTER (WHERE DISTINCT_POINTS.difficulty = 'Easy')::int AS easy_solved,
  COUNT(DISTINCT_POINTS.problem_slug) FILTER (WHERE DISTINCT_POINTS.difficulty = 'Medium')::int AS medium_solved,
  COUNT(DISTINCT_POINTS.problem_slug) FILTER (WHERE DISTINCT_POINTS.difficulty = 'Hard')::int AS hard_solved
FROM public.profiles p
LEFT JOIN (
  SELECT DISTINCT ON (user_id, problem_slug) user_id, problem_slug, difficulty, points
  FROM public.submissions
  WHERE verdict = 'Accepted'
  ORDER BY user_id, problem_slug, points DESC
) DISTINCT_POINTS ON DISTINCT_POINTS.user_id = p.id
GROUP BY p.id, p.username, p.display_name, p.company, p.avatar_url;
GRANT SELECT ON public.leaderboard_stats TO anon, authenticated, service_role;

-- GROUPS
CREATE TABLE public.groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  topic TEXT NOT NULL DEFAULT 'General',
  created_by UUID REFERENCES auth.users ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.groups TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.groups TO authenticated;
GRANT ALL ON public.groups TO service_role;
ALTER TABLE public.groups ENABLE ROW LEVEL SECURITY;
CREATE POLICY "groups_public_read" ON public.groups FOR SELECT USING (true);
CREATE POLICY "groups_insert_auth" ON public.groups FOR INSERT TO authenticated WITH CHECK (auth.uid() = created_by);
CREATE POLICY "groups_update_own" ON public.groups FOR UPDATE TO authenticated USING (auth.uid() = created_by) WITH CHECK (auth.uid() = created_by);
CREATE POLICY "groups_delete_own" ON public.groups FOR DELETE TO authenticated USING (auth.uid() = created_by);

CREATE TABLE public.group_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID NOT NULL REFERENCES public.groups ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (group_id, user_id)
);
GRANT SELECT ON public.group_members TO anon;
GRANT SELECT, INSERT, DELETE ON public.group_members TO authenticated;
GRANT ALL ON public.group_members TO service_role;
ALTER TABLE public.group_members ENABLE ROW LEVEL SECURITY;
CREATE POLICY "group_members_public_read" ON public.group_members FOR SELECT USING (true);
CREATE POLICY "group_members_join_self" ON public.group_members FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "group_members_leave_self" ON public.group_members FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE TABLE public.group_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID NOT NULL REFERENCES public.groups ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.group_messages TO anon;
GRANT SELECT, INSERT, DELETE ON public.group_messages TO authenticated;
GRANT ALL ON public.group_messages TO service_role;
ALTER TABLE public.group_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "group_messages_public_read" ON public.group_messages FOR SELECT USING (true);
CREATE POLICY "group_messages_insert_own" ON public.group_messages FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "group_messages_delete_own" ON public.group_messages FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE INDEX group_messages_group_idx ON public.group_messages (group_id, created_at);
ALTER PUBLICATION supabase_realtime ADD TABLE public.group_messages;

-- INTERVIEW BLOGS
CREATE TABLE public.interview_blogs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  title TEXT NOT NULL,
  company TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT '',
  outcome TEXT NOT NULL DEFAULT 'Pending',
  difficulty TEXT NOT NULL DEFAULT 'Medium',
  rounds INTEGER NOT NULL DEFAULT 1,
  tags TEXT[] NOT NULL DEFAULT '{}',
  content TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.interview_blogs TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.interview_blogs TO authenticated;
GRANT ALL ON public.interview_blogs TO service_role;
ALTER TABLE public.interview_blogs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "blogs_public_read" ON public.interview_blogs FOR SELECT USING (true);
CREATE POLICY "blogs_insert_own" ON public.interview_blogs FOR INSERT TO authenticated WITH CHECK (auth.uid() = author_id);
CREATE POLICY "blogs_update_own" ON public.interview_blogs FOR UPDATE TO authenticated USING (auth.uid() = author_id) WITH CHECK (auth.uid() = author_id);
CREATE POLICY "blogs_delete_own" ON public.interview_blogs FOR DELETE TO authenticated USING (auth.uid() = author_id);

CREATE TABLE public.blog_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  blog_id UUID NOT NULL REFERENCES public.interview_blogs ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.blog_comments TO anon;
GRANT SELECT, INSERT, DELETE ON public.blog_comments TO authenticated;
GRANT ALL ON public.blog_comments TO service_role;
ALTER TABLE public.blog_comments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "blog_comments_public_read" ON public.blog_comments FOR SELECT USING (true);
CREATE POLICY "blog_comments_insert_own" ON public.blog_comments FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "blog_comments_delete_own" ON public.blog_comments FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE TABLE public.blog_likes (
  blog_id UUID NOT NULL REFERENCES public.interview_blogs ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (blog_id, user_id)
);
GRANT SELECT ON public.blog_likes TO anon;
GRANT SELECT, INSERT, DELETE ON public.blog_likes TO authenticated;
GRANT ALL ON public.blog_likes TO service_role;
ALTER TABLE public.blog_likes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "blog_likes_public_read" ON public.blog_likes FOR SELECT USING (true);
CREATE POLICY "blog_likes_insert_own" ON public.blog_likes FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "blog_likes_delete_own" ON public.blog_likes FOR DELETE TO authenticated USING (auth.uid() = user_id);

INSERT INTO public.groups (slug, name, description, topic) VALUES
  ('interview-experiences', 'Interview Experiences', 'Share how your interviews went — rounds, questions, verdicts and lessons.', 'Interviews'),
  ('dsa-doubts', 'DSA Doubts', 'Stuck on a problem? Ask here and learn from other developers.', 'DSA'),
  ('system-design', 'System Design Circle', 'Discuss scalable architectures, trade-offs and design-round prep.', 'System Design'),
  ('off-campus-referrals', 'Referrals & Off-campus', 'Hiring drives, referrals and application strategy for learners.', 'Careers');