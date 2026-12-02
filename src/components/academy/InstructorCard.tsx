import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { db } from '@/lib/academy';
import { toast } from 'sonner';
import { Avatar, usePeople } from './people';
import { BadgeCheck } from 'lucide-react';
import { ShowcaseDisplay } from './InstructorShowcase';

export default function InstructorCard({ instructorId }: { instructorId: string }) {
  const { user } = useAuth();
  const person = usePeople([instructorId])[instructorId];
  const [count, setCount] = useState(0);
  const [following, setFollowing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [courses, setCourses] = useState(0);
  const load = async () => {
    const { data } = await db.rpc('academy_follower_count', { _instructor: instructorId });
    setCount(data ?? 0);
    const { count: cc } = await db.from('academy_courses').select('id', { count: 'exact', head: true }).eq('instructor_id', instructorId).eq('status', 'published');
    setCourses(cc ?? 0);
    if (user) {
      const { data: f } = await db.from('academy_instructor_follows').select('instructor_id').eq('follower_id', user.id).eq('instructor_id', instructorId).maybeSingle();
      setFollowing(!!f);
    }
  };
  useEffect(() => { load(); }, [instructorId, user]);
  const toggle = async () => {
    if (!user) { toast.error('Please sign in to follow this instructor'); return; }
    setBusy(true);
    const { error } = following
      ? await db.from('academy_instructor_follows').delete().eq('follower_id', user.id).eq('instructor_id', instructorId)
      : await db.from('academy_instructor_follows').insert({ follower_id: user.id, instructor_id: instructorId });
    setBusy(false);
    if (error) toast.error('Could not update follow. Please try again.'); else load();
  };
  const name = person?.full_name ?? '…';
  return <section className="space-y-5">
    <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Your instructor</h2>
    <div className="grid overflow-hidden rounded-2xl border border-border bg-card sm:grid-cols-[220px_1fr]">
      <div className="aspect-square bg-muted sm:aspect-auto">{person?.avatar_url ? <img src={person.avatar_url} alt={name} className="h-full w-full object-cover" /> : <div className="flex h-full min-h-48 items-center justify-center"><Avatar person={person} size={96} /></div>}</div>
      <div className="flex flex-col gap-4 p-6">
        <div><p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Instructor</p>
          <p className="mt-1 flex items-center gap-2 text-2xl font-bold">{name}<BadgeCheck className="h-5 w-5 text-primary" /></p>
          {person?.title && <p className="text-sm text-muted-foreground">{person.title}</p>}</div>
        {person?.bio && <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">{person.bio}</p>}
        <div className="flex gap-6 text-sm"><span><b className="text-lg">{courses}</b> <span className="text-muted-foreground">courses</span></span><span><b className="text-lg">{count}</b> <span className="text-muted-foreground">followers</span></span></div>
        {user?.id !== instructorId && <div className="mt-auto border-t border-border pt-4"><Button className="rounded-full" variant={following ? 'outline' : 'default'} disabled={busy} onClick={toggle}>{following ? 'Following' : 'Follow instructor'}</Button></div>}
      </div>
    </div>
    <ShowcaseDisplay userId={instructorId} />
  </section>;
}
