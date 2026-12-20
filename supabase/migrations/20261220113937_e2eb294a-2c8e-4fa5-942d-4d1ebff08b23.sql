CREATE TABLE IF NOT EXISTS public.academy_payments (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), enrollment_id uuid NOT NULL UNIQUE REFERENCES public.academy_enrollments(id), instructor_id uuid NOT NULL, amount numeric(12,2) NOT NULL, payment_reference text NOT NULL UNIQUE, confirmed_by uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.academy_payments TO authenticated;
GRANT ALL ON public.academy_payments TO service_role;
ALTER TABLE public.academy_payments ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='academy_payments' AND policyname='Instructor and staff read confirmed Academy payments') THEN CREATE POLICY "Instructor and staff read confirmed Academy payments" ON public.academy_payments FOR SELECT TO authenticated USING (instructor_id=auth.uid() OR public.is_admin_user(auth.uid())); END IF; END $$;
CREATE INDEX IF NOT EXISTS academy_payments_instructor_idx ON public.academy_payments(instructor_id,created_at);
CREATE TABLE IF NOT EXISTS public.academy_withdrawals (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), instructor_id uuid NOT NULL, amount numeric(12,2) NOT NULL, fee_amount numeric(12,2) NOT NULL, net_amount numeric(12,2) NOT NULL, destination text NOT NULL, status text NOT NULL DEFAULT 'pending', payment_reference text, review_note text, reviewed_by uuid, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.academy_withdrawals TO authenticated;
GRANT ALL ON public.academy_withdrawals TO service_role;
ALTER TABLE public.academy_withdrawals ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='academy_withdrawals' AND policyname='Instructor and staff read Academy withdrawals') THEN CREATE POLICY "Instructor and staff read Academy withdrawals" ON public.academy_withdrawals FOR SELECT TO authenticated USING (instructor_id=auth.uid() OR public.is_admin_user(auth.uid())); END IF; END $$;
CREATE INDEX IF NOT EXISTS academy_withdrawals_instructor_idx ON public.academy_withdrawals(instructor_id,status,created_at);
CREATE OR REPLACE FUNCTION public.academy_withdrawal_timestamp() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN NEW.updated_at:=now(); RETURN NEW; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgrelid='public.academy_withdrawals'::regclass AND tgname='academy_withdrawal_timestamp') THEN CREATE TRIGGER academy_withdrawal_timestamp BEFORE UPDATE ON public.academy_withdrawals FOR EACH ROW EXECUTE FUNCTION public.academy_withdrawal_timestamp(); END IF; END $$;
CREATE OR REPLACE FUNCTION public.academy_confirm_payment(_enrollment_id uuid,_amount numeric,_reference text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE _instructor uuid; _id uuid;
BEGIN
 IF auth.uid() IS NULL OR NOT public.is_admin_user(auth.uid()) THEN RAISE EXCEPTION 'Staff access required'; END IF;
 IF _amount IS NULL OR _amount<=0 OR _amount>9999999999 OR round(_amount,2)<>_amount THEN RAISE EXCEPTION 'Enter a positive USD amount with at most two decimal places'; END IF;
 IF _reference IS NULL OR length(trim(_reference))<3 OR length(trim(_reference))>200 THEN RAISE EXCEPTION 'Payment reference must be 3 to 200 characters'; END IF;
 SELECT c.instructor_id INTO _instructor FROM public.academy_enrollments e JOIN public.academy_courses c ON c.id=e.course_id WHERE e.id=_enrollment_id;
 IF _instructor IS NULL THEN RAISE EXCEPTION 'Enrollment not found'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(_instructor::text,0));
 INSERT INTO public.academy_payments(enrollment_id,instructor_id,amount,payment_reference,confirmed_by) VALUES(_enrollment_id,_instructor,_amount,trim(_reference),auth.uid()) RETURNING id INTO _id;
 RETURN _id;
END $$;
CREATE OR REPLACE FUNCTION public.academy_request_withdrawal(_amount numeric,_destination text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE _available numeric; _fee numeric; _id uuid;
BEGIN
 IF auth.uid() IS NULL OR public.is_approved_instructor(auth.uid()) IS NULL THEN RAISE EXCEPTION 'Approved instructor access required'; END IF;
 IF _amount IS NULL OR _amount<20 OR _amount>9999999999 OR round(_amount,2)<>_amount THEN RAISE EXCEPTION 'Minimum withdrawal is $20; use at most two decimal places'; END IF;
 IF _destination IS NULL OR length(trim(_destination))<5 OR length(trim(_destination))>500 THEN RAISE EXCEPTION 'Enter your payment provider and account (5 to 500 characters)'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(auth.uid()::text,0));
 SELECT coalesce((SELECT sum(amount) FROM public.academy_payments WHERE instructor_id=auth.uid()),0)-coalesce((SELECT sum(amount) FROM public.academy_withdrawals WHERE instructor_id=auth.uid() AND status IN ('pending','completed')),0) INTO _available;
 IF _amount>_available THEN RAISE EXCEPTION 'Withdrawal exceeds available Academy balance'; END IF;
 _fee:=round(_amount*0.15,2);
 INSERT INTO public.academy_withdrawals(instructor_id,amount,fee_amount,net_amount,destination) VALUES(auth.uid(),_amount,_fee,_amount-_fee,trim(_destination)) RETURNING id INTO _id;
 RETURN _id;
END $$;
CREATE OR REPLACE FUNCTION public.academy_review_withdrawal(_id uuid,_decision text,_reference text DEFAULT NULL,_note text DEFAULT NULL) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE _w public.academy_withdrawals;
BEGIN
 IF auth.uid() IS NULL OR NOT public.is_admin_user(auth.uid()) THEN RAISE EXCEPTION 'Staff access required'; END IF;
 IF _decision NOT IN ('completed','rejected') OR _decision IS NULL THEN RAISE EXCEPTION 'Invalid decision'; END IF;
 IF _decision='completed' AND (_reference IS NULL OR length(trim(_reference))<3 OR length(trim(_reference))>200) THEN RAISE EXCEPTION 'Enter the actual payout reference'; END IF;
 IF length(coalesce(_note,''))>1000 OR (_decision='rejected' AND length(trim(coalesce(_note,'')))<3) THEN RAISE EXCEPTION 'Enter a rejection reason (3 to 1000 characters)'; END IF;
 SELECT * INTO _w FROM public.academy_withdrawals WHERE id=_id;
 IF _w.id IS NULL THEN RAISE EXCEPTION 'Withdrawal not found'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(_w.instructor_id::text,0));
 SELECT * INTO _w FROM public.academy_withdrawals WHERE id=_id FOR UPDATE;
 IF _w.status<>'pending' THEN RAISE EXCEPTION 'Withdrawal already reviewed'; END IF;
 UPDATE public.academy_withdrawals SET status=_decision,payment_reference=CASE WHEN _decision='completed' THEN trim(_reference) END,review_note=_note,reviewed_by=auth.uid() WHERE id=_id;
END $$;
REVOKE ALL ON FUNCTION public.academy_confirm_payment(uuid,numeric,text), public.academy_request_withdrawal(numeric,text), public.academy_review_withdrawal(uuid,text,text,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.academy_confirm_payment(uuid,numeric,text), public.academy_request_withdrawal(numeric,text), public.academy_review_withdrawal(uuid,text,text,text) TO authenticated,service_role;