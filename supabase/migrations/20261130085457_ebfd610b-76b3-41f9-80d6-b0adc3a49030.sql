CREATE OR REPLACE FUNCTION public.academy_exam_answer(_game uuid,_index integer,_answer integer) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE g public.academy_exam_games; q jsonb; points integer; elapsed numeric; nm text;
BEGIN SELECT * INTO g FROM public.academy_exam_games WHERE id=_game FOR UPDATE;
 IF auth.uid() IS NULL OR g.id IS NULL THEN RAISE EXCEPTION 'Exam access denied'; END IF;
 IF g.instructor_id=auth.uid() THEN
   SELECT coalesce(nullif(full_name,''),'Instructor') INTO nm FROM public.profiles WHERE id=auth.uid();
   INSERT INTO public.academy_exam_players(game_id,student_id,display_name) VALUES(_game,auth.uid(),coalesce(nm,'Instructor')||' (Instructor)') ON CONFLICT DO NOTHING;
 ELSIF NOT EXISTS(SELECT 1 FROM public.academy_exam_players WHERE game_id=_game AND student_id=auth.uid()) OR NOT EXISTS(SELECT 1 FROM public.academy_enrollments WHERE course_id=g.course_id AND student_id=auth.uid()) THEN RAISE EXCEPTION 'Join as an enrolled student first'; END IF;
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
DECLARE g public.academy_exam_games; q jsonb; board jsonb; mine jsonb; summary jsonb; np int; na int;
BEGIN SELECT * INTO g FROM public.academy_exam_games WHERE id=_game FOR UPDATE;
 IF auth.uid() IS NULL OR g.id IS NULL OR (g.instructor_id<>auth.uid() AND NOT EXISTS(SELECT 1 FROM public.academy_enrollments WHERE course_id=g.course_id AND student_id=auth.uid())) THEN RAISE EXCEPTION 'Exam access denied'; END IF;
 q:=g.questions->g.question_index;
 IF g.phase='question' THEN
   SELECT count(*) INTO np FROM public.academy_exam_players WHERE game_id=_game;
   SELECT count(*) INTO na FROM public.academy_exam_answers WHERE game_id=_game AND question_index=g.question_index;
   IF clock_timestamp()>g.opened_at+make_interval(secs=>(q->>'seconds')::integer) OR (np>0 AND na>=np) THEN
     UPDATE public.academy_exam_games SET phase='results',updated_at=clock_timestamp() WHERE id=_game RETURNING * INTO g;
   END IF;
 ELSIF g.phase='results' AND clock_timestamp()>g.updated_at+interval '5 seconds' THEN
   IF g.question_index+1>=jsonb_array_length(g.questions) THEN
     UPDATE public.academy_exam_games SET phase='finished',updated_at=clock_timestamp() WHERE id=_game RETURNING * INTO g;
   ELSE
     UPDATE public.academy_exam_games SET phase='question',question_index=g.question_index+1,opened_at=clock_timestamp(),updated_at=clock_timestamp() WHERE id=_game RETURNING * INTO g;
   END IF;
   q:=g.questions->g.question_index;
 END IF;
 SELECT jsonb_build_object('answer',answer_index,'points',CASE WHEN g.phase IN ('results','finished') THEN points ELSE NULL END) INTO mine FROM public.academy_exam_answers WHERE game_id=_game AND student_id=auth.uid() AND question_index=g.question_index;
 IF g.phase IN ('results','finished','waiting') THEN SELECT coalesce(jsonb_agg(row),'[]') INTO board FROM (SELECT p.display_name,coalesce(sum(a.points),0) AS points FROM public.academy_exam_players p LEFT JOIN public.academy_exam_answers a ON a.game_id=p.game_id AND a.student_id=p.student_id WHERE p.game_id=_game GROUP BY p.student_id,p.display_name ORDER BY points DESC,p.display_name LIMIT 100) row; END IF;
 IF g.phase='finished' THEN
   SELECT jsonb_build_object('correct',count(*) FILTER (WHERE points>0),'wrong',count(*) FILTER (WHERE points=0),'answered',count(*),'total',jsonb_array_length(g.questions),'points',coalesce(sum(points),0)) INTO summary FROM public.academy_exam_answers WHERE game_id=_game AND student_id=auth.uid();
 END IF;
 RETURN jsonb_build_object('id',g.id,'title',g.title,'host',g.instructor_id=auth.uid(),'phase',g.phase,'index',g.question_index,'total',jsonb_array_length(g.questions),'question',CASE WHEN g.phase='waiting' THEN NULL ELSE jsonb_build_object('prompt',q->'prompt','type',q->'type','options',q->'options','seconds',q->'seconds') END,'correct',CASE WHEN g.phase IN ('results','finished') THEN q->'correct' ELSE NULL END,'deadline',g.opened_at+make_interval(secs=>(q->>'seconds')::integer),'players',(SELECT count(*) FROM public.academy_exam_players WHERE game_id=_game),'answers',(SELECT count(*) FROM public.academy_exam_answers WHERE game_id=_game AND question_index=g.question_index),'mine',mine,'leaderboard',board,'summary',summary);
END $$;