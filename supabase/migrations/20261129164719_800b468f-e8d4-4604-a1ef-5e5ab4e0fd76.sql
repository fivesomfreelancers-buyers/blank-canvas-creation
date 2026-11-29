CREATE TABLE IF NOT EXISTS public.connection_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id uuid NOT NULL,
  freelancer_id uuid NOT NULL,
  gig_id uuid REFERENCES public.gigs(id) ON DELETE SET NULL,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  conversation_id uuid REFERENCES public.conversations(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  responded_at timestamptz,
  CONSTRAINT connection_requests_pair_unique UNIQUE (requester_id, freelancer_id),
  CONSTRAINT connection_requests_status_valid CHECK (status IN ('pending', 'accepted', 'declined')),
  CONSTRAINT connection_requests_message_length CHECK (char_length(message) BETWEEN 1 AND 1200),
  CONSTRAINT connection_requests_distinct_users CHECK (requester_id <> freelancer_id)
);
GRANT SELECT ON public.connection_requests TO authenticated;
GRANT ALL ON public.connection_requests TO service_role;
ALTER TABLE public.connection_requests ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Participants can view connection requests" ON public.connection_requests;
CREATE POLICY "Participants can view connection requests" ON public.connection_requests FOR SELECT TO authenticated
USING (auth.uid() = requester_id OR auth.uid() = freelancer_id);
CREATE INDEX IF NOT EXISTS connection_requests_freelancer_pending_idx ON public.connection_requests (freelancer_id, created_at DESC) WHERE status = 'pending';
CREATE INDEX IF NOT EXISTS connection_requests_requester_idx ON public.connection_requests (requester_id, created_at DESC);

CREATE OR REPLACE FUNCTION public.get_connection_state(_freelancer_user_id uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE _conversation uuid; _request public.connection_requests%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Please sign in to connect.' USING ERRCODE = 'P0001'; END IF;
  SELECT c.id INTO _conversation FROM public.conversations c
   WHERE (c.buyer_id = auth.uid() AND c.freelancer_id = _freelancer_user_id) OR (c.freelancer_id = auth.uid() AND c.buyer_id = _freelancer_user_id)
   ORDER BY c.created_at ASC LIMIT 1;
  IF _conversation IS NOT NULL THEN RETURN jsonb_build_object('status', 'accepted', 'conversation_id', _conversation); END IF;
  SELECT * INTO _request FROM public.connection_requests r WHERE r.requester_id = auth.uid() AND r.freelancer_id = _freelancer_user_id;
  IF FOUND THEN RETURN jsonb_build_object('status', _request.status, 'request_id', _request.id, 'message', _request.message); END IF;
  RETURN jsonb_build_object('status', 'none');
END;
$$;

CREATE OR REPLACE FUNCTION public.request_connection(_freelancer_user_id uuid, _message text, _gig_id uuid DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _conversation uuid; _request public.connection_requests%ROWTYPE; _text text := btrim(COALESCE(_message, '')); _risk jsonb; _rate jsonb;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Please sign in to connect.' USING ERRCODE = 'P0001'; END IF;
  IF auth.uid() = _freelancer_user_id THEN RAISE EXCEPTION 'You cannot connect with yourself.' USING ERRCODE = 'P0001'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.freelancers f WHERE f.user_id = _freelancer_user_id) THEN RAISE EXCEPTION 'Freelancer account not found.' USING ERRCODE = 'P0001'; END IF;
  IF char_length(_text) NOT BETWEEN 1 AND 1200 THEN RAISE EXCEPTION 'Write a message between 1 and 1200 characters.' USING ERRCODE = 'P0001'; END IF;
  IF _gig_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.gigs g JOIN public.freelancers f ON f.id = g.freelancer_id WHERE g.id = _gig_id AND f.user_id = _freelancer_user_id) THEN RAISE EXCEPTION 'This gig does not belong to the freelancer.' USING ERRCODE = 'P0001'; END IF;
  IF EXISTS (SELECT 1 FROM public.user_restrictions r WHERE r.user_id = auth.uid() AND r.until > now() AND r.kind IN ('suspended', 'messaging')) THEN RAISE EXCEPTION 'Your account is temporarily restricted from messaging by FIVESOM Trust & Safety.' USING ERRCODE = 'P0001'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.human_verifications h WHERE h.user_id = auth.uid() AND h.verified_until > now()) THEN RAISE EXCEPTION 'Please complete the "Verify you are human" check and try again.' USING ERRCODE = 'P0001'; END IF;
  _risk := public.detect_offplatform_contact(_text);
  IF _risk->>'risk' = 'high' THEN RAISE EXCEPTION 'SECURITY WARNING: Sharing external contact details or moving business transactions outside FIVESOM is not permitted. Keep communication and payments on FIVESOM to remain protected.' USING ERRCODE = 'P0001'; END IF;
  _rate := public.check_rate_limit('connection_request', 10, 600, auth.uid()::text);
  IF NOT COALESCE((_rate->>'allowed')::boolean, false) THEN RAISE EXCEPTION 'Too many connection requests. Please try again later.' USING ERRCODE = 'P0001'; END IF;
  SELECT c.id INTO _conversation FROM public.conversations c
   WHERE (c.buyer_id = auth.uid() AND c.freelancer_id = _freelancer_user_id) OR (c.freelancer_id = auth.uid() AND c.buyer_id = _freelancer_user_id)
   ORDER BY c.created_at ASC LIMIT 1;
  IF _conversation IS NOT NULL THEN RETURN jsonb_build_object('status', 'accepted', 'conversation_id', _conversation); END IF;
  SELECT * INTO _request FROM public.connection_requests r WHERE r.requester_id = auth.uid() AND r.freelancer_id = _freelancer_user_id FOR UPDATE;
  IF FOUND AND _request.status = 'pending' THEN RETURN jsonb_build_object('status', 'pending', 'request_id', _request.id); END IF;
  INSERT INTO public.connection_requests (requester_id, freelancer_id, gig_id, message) VALUES (auth.uid(), _freelancer_user_id, _gig_id, _text)
  ON CONFLICT (requester_id, freelancer_id) DO UPDATE SET gig_id = EXCLUDED.gig_id, message = EXCLUDED.message, status = 'pending', conversation_id = NULL, created_at = now(), responded_at = NULL
  RETURNING * INTO _request;
  RETURN jsonb_build_object('status', 'pending', 'request_id', _request.id);
END;
$$;

CREATE OR REPLACE FUNCTION public.respond_connection_request(_request_id uuid, _decision text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _request public.connection_requests%ROWTYPE; _conversation uuid;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Please sign in.' USING ERRCODE = 'P0001'; END IF;
  IF _decision NOT IN ('accepted', 'declined') THEN RAISE EXCEPTION 'Invalid decision.' USING ERRCODE = 'P0001'; END IF;
  SELECT * INTO _request FROM public.connection_requests r WHERE r.id = _request_id FOR UPDATE;
  IF NOT FOUND OR _request.freelancer_id <> auth.uid() THEN RAISE EXCEPTION 'Connection request not found.' USING ERRCODE = 'P0001'; END IF;
  IF _request.status <> 'pending' THEN RETURN jsonb_build_object('status', _request.status, 'conversation_id', _request.conversation_id); END IF;
  IF _decision = 'declined' THEN
    UPDATE public.connection_requests SET status = 'declined', responded_at = now() WHERE id = _request.id;
    RETURN jsonb_build_object('status', 'declined');
  END IF;
  SELECT c.id INTO _conversation FROM public.conversations c
   WHERE (c.buyer_id = _request.requester_id AND c.freelancer_id = _request.freelancer_id) OR (c.freelancer_id = _request.requester_id AND c.buyer_id = _request.freelancer_id)
   ORDER BY c.created_at ASC LIMIT 1;
  IF _conversation IS NULL THEN
    INSERT INTO public.conversations (buyer_id, freelancer_id) VALUES (_request.requester_id, _request.freelancer_id) RETURNING id INTO _conversation;
  END IF;
  UPDATE public.connection_requests SET status = 'accepted', conversation_id = _conversation, responded_at = now() WHERE id = _request.id;
  PERFORM set_config('fivesom.internal_connection_accept', 'on', true);
  INSERT INTO public.messages (conversation_id, sender_id, receiver_id, message) VALUES (_conversation, _request.requester_id, _request.freelancer_id, _request.message);
  RETURN jsonb_build_object('status', 'accepted', 'conversation_id', _conversation);
END;
$$;

CREATE OR REPLACE FUNCTION public.require_human_verification()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RETURN NEW; END IF;
  IF current_setting('fivesom.internal_connection_accept', true) = 'on' THEN RETURN NEW; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.human_verifications WHERE user_id = auth.uid() AND verified_until > now()) THEN RAISE EXCEPTION 'Please complete the "Verify you are human" check and try again.' USING ERRCODE = 'P0001'; END IF;
  RETURN NEW;
END
$$;

DROP POLICY IF EXISTS "Users can create conversations" ON public.conversations;
DROP POLICY IF EXISTS "Users can send messages" ON public.messages;
DROP POLICY IF EXISTS "Participants can send messages" ON public.messages;
CREATE POLICY "Participants can send messages" ON public.messages FOR INSERT TO authenticated
WITH CHECK (auth.uid() = sender_id AND EXISTS (
  SELECT 1 FROM public.conversations c WHERE c.id = conversation_id
  AND ((c.buyer_id = auth.uid() AND c.freelancer_id = receiver_id) OR (c.freelancer_id = auth.uid() AND c.buyer_id = receiver_id))
));
REVOKE ALL ON FUNCTION public.get_connection_state(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.request_connection(uuid, text, uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.respond_connection_request(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_connection_state(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.request_connection(uuid, text, uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.respond_connection_request(uuid, text) TO authenticated, service_role;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'connection_requests') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.connection_requests;
  END IF;
END $$;