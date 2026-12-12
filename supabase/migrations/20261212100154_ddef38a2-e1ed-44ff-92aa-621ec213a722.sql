CREATE OR REPLACE FUNCTION public.academy_has_access(_lesson uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
SELECT EXISTS(SELECT 1 FROM public.academy_lessons l JOIN public.academy_courses c ON c.id=l.course_id WHERE l.id=_lesson AND (c.instructor_id=auth.uid() OR public.is_admin_user(auth.uid()) OR public.is_founder_user(auth.uid()) OR (c.status='published' AND (EXISTS(SELECT 1 FROM public.academy_enrollments e WHERE e.course_id=c.id AND e.student_id=auth.uid() AND NOT EXISTS(SELECT 1 FROM public.academy_lessons prior WHERE prior.course_id=l.course_id AND (prior.position,prior.id)<(l.position,l.id) AND NOT (prior.id=ANY(COALESCE(e.completed_lessons,'{}'::uuid[]))))) OR (l.is_preview AND NOT EXISTS(SELECT 1 FROM public.academy_enrollments e WHERE e.course_id=c.id AND e.student_id=auth.uid())))))); $$;
CREATE OR REPLACE FUNCTION public.academy_guard_lesson_progress() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE added uuid; old_done uuid[]; new_done uuid[];
BEGIN
old_done:=CASE WHEN TG_OP='INSERT' THEN '{}'::uuid[] ELSE COALESCE(OLD.completed_lessons,'{}'::uuid[]) END;
new_done:=COALESCE(NEW.completed_lessons,'{}'::uuid[]);
IF TG_OP='UPDATE' AND (NEW.course_id IS DISTINCT FROM OLD.course_id OR NEW.student_id IS DISTINCT FROM OLD.student_id) THEN RAISE EXCEPTION 'Enrollment identity cannot be changed'; END IF;
IF TG_OP='INSERT' AND cardinality(new_done)>0 THEN RAISE EXCEPTION 'Start with the first lesson'; END IF;
IF NOT old_done <@ new_done THEN RAISE EXCEPTION 'Completed lessons cannot be removed'; END IF;
IF (SELECT count(*) FROM unnest(new_done) x WHERE NOT x=ANY(old_done))>1 THEN RAISE EXCEPTION 'Complete one lesson at a time'; END IF;
FOR added IN SELECT x FROM unnest(new_done) x WHERE NOT x=ANY(old_done) LOOP
 IF NOT EXISTS(SELECT 1 FROM public.academy_lessons WHERE id=added AND course_id=NEW.course_id) THEN RAISE EXCEPTION 'Lesson does not belong to this course'; END IF;
 IF EXISTS(SELECT 1 FROM public.academy_lessons prior JOIN public.academy_lessons target ON target.id=added WHERE prior.course_id=NEW.course_id AND (prior.position,prior.id)<(target.position,target.id) AND NOT prior.id=ANY(old_done)) THEN RAISE EXCEPTION 'Finish the previous lesson first'; END IF;
END LOOP;
RETURN NEW;
END; $$;
CREATE OR REPLACE TRIGGER academy_sequential_progress BEFORE INSERT OR UPDATE ON public.academy_enrollments FOR EACH ROW EXECUTE FUNCTION public.academy_guard_lesson_progress();