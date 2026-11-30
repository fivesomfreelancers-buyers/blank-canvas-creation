CREATE OR REPLACE FUNCTION public.academy_exam_answer(_game uuid,_index integer,_answer integer) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE g public.academy_exam_games; q jsonb; points integer; elapsed numeric; nm text;
BEGIN SELECT * INTO g FROM public.academy_exam_games WHERE id=_game FOR UPDATE;
 IF auth.uid() IS NULL OR g.id IS NULL THEN RAISE EXCEPTION 'Exam access denied'; END IF;
 IF g.instructor_id=auth.uid() THEN
   SELECT coalesce(nullif(full_name,''),'Instructor') INTO nm FROM public.profiles WHERE id=auth.uid();
   INSERT INTO public.academy_exam_players(game_id,student_id,display_name) VALUES(_game,auth.uid(),coalesce(nm,'Instructor')||' (Instructor)') ON CONFLICT DO NOTHING;
 ELSIF EXISTS(SELECT 1 FROM public.academy_enrollments WHERE course_id=g.course_id AND student_id=auth.uid()) THEN
   SELECT coalesce(nullif(full_name,''),'Student') INTO nm FROM public.profiles WHERE id=auth.uid();
   INSERT INTO public.academy_exam_players(game_id,student_id,display_name) VALUES(_game,auth.uid(),coalesce(nm,'Student')) ON CONFLICT DO NOTHING;
 ELSE RAISE EXCEPTION 'Only enrolled students can answer'; END IF;
 IF g.phase<>'question' OR _index IS DISTINCT FROM g.question_index THEN RAISE EXCEPTION 'This question is closed'; END IF;
 q:=g.questions->g.question_index;
 elapsed:=extract(epoch FROM clock_timestamp()-g.opened_at);
 IF elapsed> (q->>'seconds')::integer THEN RAISE EXCEPTION 'Time is up'; END IF;
 IF _answer IS NULL OR _answer<0 OR _answer>=jsonb_array_length(q->'options') THEN RAISE EXCEPTION 'Choose a valid answer'; END IF;
 IF EXISTS(SELECT 1 FROM public.academy_exam_answers WHERE game_id=_game AND student_id=auth.uid() AND question_index=_index) THEN RAISE EXCEPTION 'Answer already submitted'; END IF;
 points:=CASE WHEN _answer=(q->>'correct')::integer THEN 1000 ELSE 0 END;
 INSERT INTO public.academy_exam_answers(game_id,student_id,question_index,answer_index,points) VALUES(_game,auth.uid(),_index,_answer,points);
 RETURN 1;
END $$;