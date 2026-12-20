-- Run in a transaction and roll back: no real payment or withdrawal is retained.
BEGIN;
DO $$
DECLARE teacher uuid; staff uuid; enrollment uuid; wid uuid; result public.academy_withdrawals;
BEGIN
 SELECT user_id INTO teacher FROM public.instructor_applications WHERE status='approved' LIMIT 1;
 SELECT user_id INTO staff FROM public.user_roles WHERE role IN ('admin','founder','super_admin') LIMIT 1;
 SELECT e.id INTO enrollment FROM public.academy_enrollments e JOIN public.academy_courses c ON c.id=e.course_id WHERE c.instructor_id=teacher LIMIT 1;
 IF teacher IS NULL OR staff IS NULL OR enrollment IS NULL THEN RAISE EXCEPTION 'Approved instructor, staff and enrollment needed for this rollback test'; END IF;
 PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',staff,'role','authenticated')::text,true);
 PERFORM public.academy_confirm_payment(enrollment,100,'ROLLBACK-ACADEMY-TEST');
 BEGIN PERFORM public.academy_confirm_payment(enrollment,100,'ROLLBACK-ACADEMY-TEST'); RAISE EXCEPTION 'duplicate accepted'; EXCEPTION WHEN unique_violation THEN NULL; END;
 PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',teacher,'role','authenticated')::text,true);
 BEGIN PERFORM public.academy_request_withdrawal(19.99,'Test destination'); RAISE EXCEPTION 'minimum not enforced'; EXCEPTION WHEN raise_exception THEN IF SQLERRM NOT LIKE 'Minimum withdrawal%' THEN RAISE; END IF; END;
 PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',gen_random_uuid(),'role','authenticated')::text,true);
 BEGIN PERFORM public.academy_confirm_payment(enrollment,1,'TEACHER-FORGERY'); RAISE EXCEPTION 'teacher credited own account'; EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'Staff access required' THEN RAISE; END IF; END;
 PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',teacher,'role','authenticated')::text,true);
 wid:=public.academy_request_withdrawal(20,'Test destination');
 SELECT * INTO result FROM public.academy_withdrawals WHERE id=wid;
 IF result.fee_amount<>3 OR result.net_amount<>17 THEN RAISE EXCEPTION '15 percent fee incorrect'; END IF;
 BEGIN PERFORM public.academy_request_withdrawal(81,'Test destination'); RAISE EXCEPTION 'reserved balance ignored'; EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'Withdrawal exceeds available Academy balance' THEN RAISE; END IF; END;
 PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',staff,'role','authenticated')::text,true);
 PERFORM public.academy_review_withdrawal(wid,'rejected',NULL,'Rollback test rejection');
 PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',teacher,'role','authenticated')::text,true);
 wid:=public.academy_request_withdrawal(100,'Test destination');
 PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',staff,'role','authenticated')::text,true);
 PERFORM public.academy_review_withdrawal(wid,'completed','ROLLBACK-PAYOUT',NULL);
 BEGIN PERFORM public.academy_review_withdrawal(wid,'completed','ROLLBACK-PAYOUT',NULL); RAISE EXCEPTION 'review repeated'; EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'Withdrawal already reviewed' THEN RAISE; END IF; END;
 PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',teacher,'role','authenticated')::text,true);
 BEGIN PERFORM public.academy_request_withdrawal(20,'Test destination'); RAISE EXCEPTION 'paid balance reused'; EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'Withdrawal exceeds available Academy balance' THEN RAISE; END IF; END;
END $$;
ROLLBACK;
