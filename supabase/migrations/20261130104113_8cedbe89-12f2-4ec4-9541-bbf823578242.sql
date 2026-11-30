CREATE OR REPLACE FUNCTION public.academy_course_classmates(_course uuid)
RETURNS TABLE(id uuid, full_name text, avatar_url text, is_instructor boolean)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
 IF auth.uid() IS NULL OR (public.academy_course_owner(_course) IS DISTINCT FROM auth.uid() AND NOT EXISTS(SELECT 1 FROM public.academy_enrollments WHERE course_id=_course AND student_id=auth.uid())) THEN RAISE EXCEPTION 'Course membership required'; END IF;
 RETURN QUERY
  SELECT c.instructor_id, p.full_name, p.profile_image_url, true FROM public.academy_courses c LEFT JOIN public.profiles p ON p.id=c.instructor_id WHERE c.id=_course
  UNION ALL
  SELECT e.student_id, p.full_name, p.profile_image_url, false FROM public.academy_enrollments e LEFT JOIN public.profiles p ON p.id=e.student_id WHERE e.course_id=_course;
END $$;
REVOKE ALL ON FUNCTION public.academy_course_classmates(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.academy_course_classmates(uuid) TO authenticated;