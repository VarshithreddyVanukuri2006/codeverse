CREATE TABLE public.game_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  game_id text NOT NULL,
  score integer NOT NULL DEFAULT 0 CHECK (score >= 0 AND score <= 100000),
  rounds integer NOT NULL DEFAULT 0 CHECK (rounds >= 0 AND rounds <= 1000),
  correct integer NOT NULL DEFAULT 0 CHECK (correct >= 0 AND correct <= 1000),
  best_streak integer NOT NULL DEFAULT 0 CHECK (best_streak >= 0 AND best_streak <= 1000),
  won boolean NOT NULL DEFAULT false,
  duration_ms integer NOT NULL DEFAULT 0 CHECK (duration_ms >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX game_results_game_score_idx ON public.game_results (game_id, score DESC);
CREATE INDEX game_results_user_idx ON public.game_results (user_id, created_at DESC);

GRANT SELECT ON public.game_results TO authenticated;
GRANT ALL ON public.game_results TO service_role;

ALTER TABLE public.game_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "game_results_select_own" ON public.game_results
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "game_results_admin_all" ON public.game_results
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE VIEW public.game_leaderboard_stats AS
SELECT
  r.game_id,
  r.user_id,
  p.username,
  p.display_name,
  MAX(r.score) AS best_score,
  COUNT(*)::int AS plays,
  COUNT(*) FILTER (WHERE r.won)::int AS wins,
  COUNT(*) FILTER (WHERE NOT r.won)::int AS losses,
  MAX(r.best_streak) AS best_streak,
  SUM(r.score)::int AS total_score
FROM public.game_results r
JOIN public.profiles p ON p.id = r.user_id
GROUP BY r.game_id, r.user_id, p.username, p.display_name;

REVOKE ALL ON public.game_leaderboard_stats FROM anon, authenticated;
GRANT SELECT ON public.game_leaderboard_stats TO service_role;