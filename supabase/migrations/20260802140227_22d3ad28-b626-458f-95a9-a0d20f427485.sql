DROP POLICY "Anyone can read active announcements" ON public.announcements;

CREATE POLICY "Anyone can read active announcements"
ON public.announcements FOR SELECT TO anon, authenticated
USING (active);

CREATE POLICY "Admins can read all announcements"
ON public.announcements FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'));