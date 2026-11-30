DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'academy_community_posts'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.academy_community_posts;
  END IF;
END
$$;