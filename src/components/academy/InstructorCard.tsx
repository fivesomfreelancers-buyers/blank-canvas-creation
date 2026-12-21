import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { db } from '@/lib/academy';
import { toast } from 'sonner';
import { Avatar, usePeople } from './people';
import { BadgeCheck } from 'lucide-react';
import { ShowcaseDisplay } from './InstructorShowcase';
import { certificateUrl } from './CertificateMaker';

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
  return <section aria-label="Your instructor" className="overflow-hidden rounded-2xl border border-primary/25 bg-gradient-to-br from-primary/15 to-card p-5 sm:p-7">
    <div className="flex items-center gap-4 sm:gap-5">
      <div className="shrink-0"><Avatar person={person} size={88} /></div>
      <div className="min-w-0 flex-1 space-y-1.5">
        <h2 className="text-xs font-bold uppercase tracking-widest text-primary">Your instructor</h2>
        <p className="flex items-center gap-2 text-xl font-bold sm:text-2xl">{name}<BadgeCheck className="h-4 w-4 shrink-0 text-primary" /></p>
        {person?.title && <p className="text-sm font-medium text-primary">{person.title}</p>}
        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground"><span><b className="text-foreground">{courses}</b> courses</span><span><b className="text-foreground">{count}</b> followers</span>
          {user?.id !== instructorId && <Button size="sm" className="h-7 rounded-full px-3 text-xs" variant={following ? 'outline' : 'default'} disabled={busy} onClick={toggle}>{following ? 'Following' : 'Follow instructor'}</Button>}
        </div>
      </div>
    </div>
    {person?.bio && <details className="mt-5 text-sm text-muted-foreground"><summary className="cursor-pointer marker:text-primary"><span className="inline">About the instructor</span><p className="mt-1 line-clamp-2 leading-relaxed">{person.bio}</p></summary><p className="mt-2 whitespace-pre-wrap leading-relaxed">{person.bio}</p></details>}
    <div className="mt-5"><ShowcaseDisplay userId={instructorId} compact /></div>
    <div className="mt-4 flex items-center gap-4 rounded-xl border border-border bg-card/70 p-3">
      <img src={certificateUrl} alt="Fivesom certificate of completion" className="w-28 rounded-md border border-border" />
      <div><p className="text-sm font-semibold">Fivesom certificate</p><p className="text-xs text-muted-foreground">Certificate on completion</p></div>
    </div>
  </section>;
}
