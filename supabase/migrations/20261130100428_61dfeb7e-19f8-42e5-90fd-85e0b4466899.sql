drop function if exists public.academy_people(uuid[]);
create function public.academy_people(_ids uuid[])
returns table(id uuid, full_name text, avatar_url text, bio text, title text)
language sql stable security definer set search_path = public as $$
  select p.id, coalesce(nullif(p.full_name,''), p.username, 'Member')::text, p.profile_image_url::text,
    case when exists (select 1 from academy_courses c where c.instructor_id = p.id and c.status = 'published') then p.bio::text end,
    case when exists (select 1 from academy_courses c where c.instructor_id = p.id and c.status = 'published') then p.professional_title::text end
  from profiles p
  where p.id = any(_ids)
    and (
      exists (select 1 from academy_courses c where c.instructor_id = p.id and c.status = 'published')
      or p.id = auth.uid()
      or exists (select 1 from academy_community_posts cp where cp.author_id = p.id and public.is_course_member(cp.course_id, auth.uid()))
      or exists (select 1 from academy_instructor_follows f where f.follower_id = p.id and f.instructor_id = auth.uid())
    );
$$;
grant execute on function public.academy_people(uuid[]) to anon, authenticated;