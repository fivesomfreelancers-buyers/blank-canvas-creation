DROP POLICY "instructor insert" ON public.academy_courses;
CREATE POLICY "instructor insert" ON public.academy_courses FOR INSERT TO authenticated WITH CHECK (instructor_id=(SELECT auth.uid()) AND public.is_approved_instructor((SELECT auth.uid())) IS NOT NULL AND status = ANY (ARRAY['draft','pending_review','published']));
DROP POLICY "instructor update" ON public.academy_courses;
CREATE POLICY "instructor update" ON public.academy_courses FOR UPDATE TO authenticated USING (instructor_id=(SELECT auth.uid())) WITH CHECK (instructor_id=(SELECT auth.uid()) AND status = ANY (ARRAY['draft','pending_review','unpublished','published']));
UPDATE public.academy_courses SET status='published' WHERE status='pending_review';