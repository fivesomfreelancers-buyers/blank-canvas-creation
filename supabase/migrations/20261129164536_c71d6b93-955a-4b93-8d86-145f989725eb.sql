CREATE OR REPLACE FUNCTION public.get_or_create_agreement_conversation(_agreement_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE _agreement public.job_agreements%ROWTYPE; _conversation uuid;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Please sign in.' USING ERRCODE = 'P0001'; END IF;
  SELECT * INTO _agreement FROM public.job_agreements a
   WHERE a.id = _agreement_id AND auth.uid() IN (a.buyer_id, a.freelancer_user_id);
  IF NOT FOUND THEN RAISE EXCEPTION 'Project agreement not found.' USING ERRCODE = 'P0001'; END IF;

  SELECT c.id INTO _conversation FROM public.conversations c
   WHERE (c.buyer_id = _agreement.buyer_id AND c.freelancer_id = _agreement.freelancer_user_id)
      OR (c.buyer_id = _agreement.freelancer_user_id AND c.freelancer_id = _agreement.buyer_id)
   ORDER BY c.created_at ASC LIMIT 1;
  IF _conversation IS NOT NULL THEN RETURN _conversation; END IF;

  IF _agreement.freelancer_accepted_at IS NULL AND _agreement.order_id IS NULL THEN
    RAISE EXCEPTION 'Direct messaging opens after the freelancer accepts this project agreement.' USING ERRCODE = 'P0001';
  END IF;

  INSERT INTO public.conversations (buyer_id, freelancer_id)
  VALUES (_agreement.buyer_id, _agreement.freelancer_user_id)
  RETURNING id INTO _conversation;
  RETURN _conversation;
END;
$$;

REVOKE ALL ON FUNCTION public.get_or_create_agreement_conversation(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_or_create_agreement_conversation(uuid) TO authenticated, service_role;