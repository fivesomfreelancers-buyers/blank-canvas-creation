CREATE TABLE IF NOT EXISTS public.academy_exams (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), course_id uuid NOT NULL REFERENCES public.academy_courses(id) ON DELETE CASCADE, title text NOT NULL, questions jsonb NOT NULL DEFAULT '[]', created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT,DELETE ON public.academy_exams TO authenticated; GRANT ALL ON public.academy_exams TO service_role;
ALTER TABLE public.academy_exams ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS exam_owner ON public.academy_exams;
CREATE POLICY exam_owner ON public.academy_exams FOR ALL TO authenticated USING (public.academy_course_owner(course_id)=auth.uid()) WITH CHECK (public.academy_course_owner(course_id)=auth.uid());
CREATE TABLE IF NOT EXISTS public.academy_exam_games (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), exam_id uuid NOT NULL REFERENCES public.academy_exams(id) ON DELETE CASCADE, course_id uuid NOT NULL REFERENCES public.academy_courses(id) ON DELETE CASCADE, instructor_id uuid NOT NULL, title text NOT NULL, questions jsonb NOT NULL, phase text NOT NULL DEFAULT 'waiting', question_index integer NOT NULL DEFAULT 0, opened_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.academy_exam_games TO service_role;
ALTER TABLE public.academy_exam_games ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS game_service ON public.academy_exam_games;
CREATE POLICY game_service ON public.academy_exam_games TO service_role USING (true) WITH CHECK (true);
CREATE TABLE IF NOT EXISTS public.academy_exam_players (game_id uuid NOT NULL REFERENCES public.academy_exam_games(id) ON DELETE CASCADE, student_id uuid NOT NULL, display_name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(game_id,student_id));
GRANT ALL ON public.academy_exam_players TO service_role;
ALTER TABLE public.academy_exam_players ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS player_service ON public.academy_exam_players;
CREATE POLICY player_service ON public.academy_exam_players TO service_role USING (true) WITH CHECK (true);
CREATE TABLE IF NOT EXISTS public.academy_exam_answers (game_id uuid NOT NULL REFERENCES public.academy_exam_games(id) ON DELETE CASCADE, student_id uuid NOT NULL, question_index integer NOT NULL, answer_index integer NOT NULL, points integer NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(game_id,student_id,question_index));
GRANT ALL ON public.academy_exam_answers TO service_role;
ALTER TABLE public.academy_exam_answers ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS answer_service ON public.academy_exam_answers;
CREATE POLICY answer_service ON public.academy_exam_answers TO service_role USING (true) WITH CHECK (true);
CREATE TABLE IF NOT EXISTS public.academy_calendar_notes (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), instructor_id uuid NOT NULL, title text NOT NULL, body text NOT NULL DEFAULT '', note_date date NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT,INSERT,UPDATE,DELETE ON public.academy_calendar_notes TO authenticated; GRANT ALL ON public.academy_calendar_notes TO service_role;
ALTER TABLE public.academy_calendar_notes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS calendar_owner ON public.academy_calendar_notes;
CREATE POLICY calendar_owner ON public.academy_calendar_notes TO authenticated USING (instructor_id=auth.uid() AND public.is_approved_instructor(auth.uid()) IS NOT NULL) WITH CHECK (instructor_id=auth.uid() AND public.is_approved_instructor(auth.uid()) IS NOT NULL);
CREATE OR REPLACE FUNCTION public.academy_exam_question_limit(_plan text) RETURNS integer LANGUAGE sql IMMUTABLE SET search_path=public AS $$ SELECT CASE _plan WHEN 'golden' THEN 50 WHEN 'platinum' THEN 100 ELSE 0 END $$;
CREATE OR REPLACE FUNCTION public.academy_exam_save(_course uuid,_title text,_questions jsonb,_id uuid DEFAULT NULL) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE lim integer; q jsonb; opt jsonb; n integer; result uuid;
BEGIN
 IF auth.uid() IS NULL OR public.academy_course_owner(_course) IS DISTINCT FROM auth.uid() THEN RAISE EXCEPTION 'Only the course instructor can save exams'; END IF;
 PERFORM 1 FROM public.instructor_applications WHERE user_id=auth.uid() AND status='approved' FOR UPDATE;
 lim:=public.academy_exam_question_limit(public.is_approved_instructor(auth.uid()));
 IF jsonb_typeof(_questions) IS DISTINCT FROM 'array' THEN RAISE EXCEPTION 'Questions must be a list'; END IF;
 n:=jsonb_array_length(_questions);
 IF lim=0 OR n<1 OR n>lim THEN RAISE EXCEPTION 'Your plan allows 1 to % questions per exam',lim; END IF;
 IF _title IS NULL OR length(trim(_title)) NOT BETWEEN 1 AND 200 THEN RAISE EXCEPTION 'Enter an exam title (up to 200 characters)'; END IF;
 FOR q IN SELECT value FROM jsonb_array_elements(_questions) LOOP
 IF jsonb_typeof(q) IS DISTINCT FROM 'object' OR q->>'type' IS NULL OR q->>'type' NOT IN ('choice','boolean') OR length(trim(coalesce(q->>'prompt',''))) NOT BETWEEN 1 AND 2000 THEN RAISE EXCEPTION 'Enter a valid question'; END IF;
 IF jsonb_typeof(q->'options') IS DISTINCT FROM 'array' THEN RAISE EXCEPTION 'Answer options are required'; END IF;
 IF jsonb_array_length(q->'options') <> (CASE WHEN q->>'type'='boolean' THEN 2 ELSE 4 END) THEN RAISE EXCEPTION 'Use two True/False options or four A/B/C/D options'; END IF;
 FOR opt IN SELECT value FROM jsonb_array_elements(q->'options') LOOP IF jsonb_typeof(opt)<>'string' OR length(trim(opt#>>'{}')) NOT BETWEEN 1 AND 500 THEN RAISE EXCEPTION 'Every option needs text'; END IF; END LOOP;
 IF q->>'type'='boolean' AND q->'options'<>'["True","False"]'::jsonb THEN RAISE EXCEPTION 'True/False options must be True and False'; END IF;
 IF coalesce(q->>'correct','') !~ '^[0-3]$' OR (q->>'correct')::integer>=jsonb_array_length(q->'options') THEN RAISE EXCEPTION 'Mark one correct answer'; END IF;
 IF coalesce(q->>'seconds','') !~ '^[0-9]{1,3}$' OR (q->>'seconds')::integer NOT BETWEEN 10 AND 120 THEN RAISE EXCEPTION 'Question time must be 10 to 120 seconds'; END IF;
 END LOOP;
 IF _id IS NULL THEN INSERT INTO public.academy_exams(course_id,title,questions) VALUES(_course,trim(_title),_questions) RETURNING id INTO result;
 ELSE UPDATE public.academy_exams SET title=trim(_title),questions=_questions,updated_at=now() WHERE id=_id AND course_id=_course RETURNING id INTO result; IF result IS NULL THEN RAISE EXCEPTION 'Exam not found'; END IF; END IF;
 RETURN result;
END $$;
CREATE OR REPLACE FUNCTION public.academy_exam_start(_exam uuid) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE e public.academy_exams; result uuid;
BEGIN SELECT * INTO e FROM public.academy_exams WHERE id=_exam;
 IF auth.uid() IS NULL OR public.academy_course_owner(e.course_id) IS DISTINCT FROM auth.uid() OR public.is_approved_instructor(auth.uid()) IS NULL THEN RAISE EXCEPTION 'Only the approved instructor can host'; END IF;
 IF jsonb_array_length(e.questions) NOT BETWEEN 1 AND public.academy_exam_question_limit(public.is_approved_instructor(auth.uid())) THEN RAISE EXCEPTION 'Exam exceeds your current plan'; END IF;
 INSERT INTO public.academy_exam_games(exam_id,course_id,instructor_id,title,questions) VALUES(e.id,e.course_id,auth.uid(),e.title,e.questions) RETURNING id INTO result; RETURN result;
END $$;
CREATE OR REPLACE FUNCTION public.academy_exam_control(_game uuid,_action text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE g public.academy_exam_games;
BEGIN SELECT * INTO g FROM public.academy_exam_games WHERE id=_game FOR UPDATE;
 IF auth.uid() IS NULL OR g.instructor_id IS DISTINCT FROM auth.uid() THEN RAISE EXCEPTION 'Only the host can control the exam'; END IF;
 IF _action='finish' AND g.phase<>'finished' THEN UPDATE public.academy_exam_games SET phase='finished',updated_at=now() WHERE id=_game;
 ELSIF _action='reveal' AND g.phase='question' THEN UPDATE public.academy_exam_games SET phase='results',updated_at=now() WHERE id=_game;
 ELSIF _action='next' AND g.phase IN ('waiting','results') THEN
 IF g.phase='results' AND g.question_index+1>=jsonb_array_length(g.questions) THEN UPDATE public.academy_exam_games SET phase='finished',updated_at=now() WHERE id=_game;
 ELSE UPDATE public.academy_exam_games SET phase='question',question_index=CASE WHEN g.phase='waiting' THEN 0 ELSE g.question_index+1 END,opened_at=clock_timestamp(),updated_at=now() WHERE id=_game; END IF;
 ELSE RAISE EXCEPTION 'Invalid exam transition'; END IF;
END $$;
CREATE OR REPLACE FUNCTION public.academy_exam_join(_game uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE g public.academy_exam_games; name text;
BEGIN SELECT * INTO g FROM public.academy_exam_games WHERE id=_game;
 IF auth.uid() IS NULL OR g.id IS NULL OR g.phase='finished' OR NOT EXISTS(SELECT 1 FROM public.academy_enrollments WHERE course_id=g.course_id AND student_id=auth.uid()) THEN RAISE EXCEPTION 'Only enrolled students can join an active exam'; END IF;
 SELECT coalesce(nullif(full_name,''),'Student') INTO name FROM public.profiles WHERE id=auth.uid();
 INSERT INTO public.academy_exam_players(game_id,student_id,display_name) VALUES(_game,auth.uid(),coalesce(name,'Student')) ON CONFLICT DO NOTHING;
END $$;
CREATE OR REPLACE FUNCTION public.academy_exam_answer(_game uuid,_index integer,_answer integer) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE g public.academy_exam_games; q jsonb; points integer; elapsed numeric;
BEGIN SELECT * INTO g FROM public.academy_exam_games WHERE id=_game FOR UPDATE;
 IF auth.uid() IS NULL OR NOT EXISTS(SELECT 1 FROM public.academy_exam_players WHERE game_id=_game AND student_id=auth.uid()) OR NOT EXISTS(SELECT 1 FROM public.academy_enrollments WHERE course_id=g.course_id AND student_id=auth.uid()) THEN RAISE EXCEPTION 'Join as an enrolled student first'; END IF;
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
CREATE OR REPLACE FUNCTION public.academy_exam_state(_game uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE g public.academy_exam_games; q jsonb; board jsonb; mine jsonb;
BEGIN SELECT * INTO g FROM public.academy_exam_games WHERE id=_game;
 IF auth.uid() IS NULL OR g.id IS NULL OR (g.instructor_id<>auth.uid() AND NOT EXISTS(SELECT 1 FROM public.academy_enrollments WHERE course_id=g.course_id AND student_id=auth.uid())) THEN RAISE EXCEPTION 'Exam access denied'; END IF;
 q:=g.questions->g.question_index;
 SELECT jsonb_build_object('answer',answer_index,'points',CASE WHEN g.phase IN ('results','finished') THEN points ELSE NULL END) INTO mine FROM public.academy_exam_answers WHERE game_id=_game AND student_id=auth.uid() AND question_index=g.question_index;
 IF g.phase IN ('results','finished','waiting') THEN SELECT coalesce(jsonb_agg(row),'[]') INTO board FROM (SELECT p.display_name,coalesce(sum(a.points),0) AS points FROM public.academy_exam_players p LEFT JOIN public.academy_exam_answers a ON a.game_id=p.game_id AND a.student_id=p.student_id WHERE p.game_id=_game GROUP BY p.student_id,p.display_name ORDER BY points DESC,p.display_name LIMIT 100) row; END IF;
 RETURN jsonb_build_object('id',g.id,'title',g.title,'host',g.instructor_id=auth.uid(),'phase',g.phase,'index',g.question_index,'total',jsonb_array_length(g.questions),'question',CASE WHEN g.phase='waiting' THEN NULL ELSE jsonb_build_object('prompt',q->'prompt','type',q->'type','options',q->'options','seconds',q->'seconds') END,'correct',CASE WHEN g.phase IN ('results','finished') THEN q->'correct' ELSE NULL END,'deadline',g.opened_at+make_interval(secs=>(q->>'seconds')::integer),'players',(SELECT count(*) FROM public.academy_exam_players WHERE game_id=_game),'answers',(SELECT count(*) FROM public.academy_exam_answers WHERE game_id=_game AND question_index=g.question_index),'mine',mine,'leaderboard',board);
END $$;
CREATE OR REPLACE FUNCTION public.academy_exam_course_games(_course uuid) RETURNS TABLE(id uuid,title text,phase text,created_at timestamptz) LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN IF auth.uid() IS NULL OR (public.academy_course_owner(_course) IS DISTINCT FROM auth.uid() AND NOT EXISTS(SELECT 1 FROM public.academy_enrollments WHERE course_id=_course AND student_id=auth.uid())) THEN RAISE EXCEPTION 'Course membership required'; END IF;
 RETURN QUERY SELECT g.id,g.title,g.phase,g.created_at FROM public.academy_exam_games g WHERE g.course_id=_course ORDER BY g.created_at DESC LIMIT 100; END $$;
CREATE OR REPLACE FUNCTION public.academy_calendar_validate() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN IF length(trim(NEW.title)) NOT BETWEEN 1 AND 200 OR length(NEW.body)>10000 THEN RAISE EXCEPTION 'Title is required (200 characters maximum); notes allow 10000 characters'; END IF; NEW.updated_at:=now(); RETURN NEW; END $$;
DROP TRIGGER IF EXISTS calendar_note_validate ON public.academy_calendar_notes;
CREATE TRIGGER calendar_note_validate BEFORE INSERT OR UPDATE ON public.academy_calendar_notes FOR EACH ROW EXECUTE FUNCTION public.academy_calendar_validate();
REVOKE ALL ON FUNCTION public.academy_exam_question_limit(text),public.academy_exam_save(uuid,text,jsonb,uuid),public.academy_exam_start(uuid),public.academy_exam_control(uuid,text),public.academy_exam_join(uuid),public.academy_exam_answer(uuid,integer,integer),public.academy_exam_state(uuid),public.academy_exam_course_games(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.academy_exam_question_limit(text),public.academy_exam_save(uuid,text,jsonb,uuid),public.academy_exam_start(uuid),public.academy_exam_control(uuid,text),public.academy_exam_join(uuid),public.academy_exam_answer(uuid,integer,integer),public.academy_exam_state(uuid),public.academy_exam_course_games(uuid) TO authenticated,service_role;