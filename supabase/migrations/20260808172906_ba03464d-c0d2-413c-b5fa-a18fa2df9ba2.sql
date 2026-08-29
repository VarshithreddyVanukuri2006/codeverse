DROP POLICY IF EXISTS "Anyone can read platform config" ON public.platform_config;

CREATE POLICY "Public can read display config keys"
ON public.platform_config
FOR SELECT
TO anon, authenticated
USING (key IN ('tier_ladder', 'game_weights'));

CREATE POLICY "Admins can read all platform config"
ON public.platform_config
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));