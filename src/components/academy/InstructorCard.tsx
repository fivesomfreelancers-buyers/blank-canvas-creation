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
  return <section className="overflow-hidden rounded-3xl border border-primary/30 bg-gradient-to-br from-primary/25 via-sky-400/10 to-primary/5 p-5 shadow-lg sm:p-8">
    <div className="grid gap-6 md:grid-cols-[1fr_220px]">
      <div className="space-y-3">
        <h2 className="text-3xl font-black uppercase tracking-tight sm:text-4xl">Your instructor</h2>
        <p className="flex items-center gap-2 text-2xl font-bold">{name}<BadgeCheck className="h-5 w-5 text-primary" /></p>
        {person?.title && <p className="text-sm font-medium text-primary">{person.title}</p>}
        {person?.bio && <p className="whitespace-pre-wrap leading-relaxed text-muted-foreground">{person.bio}</p>}
        <div className="flex gap-6 text-sm"><span><b className="text-lg">{courses}</b> <span className="text-muted-foreground">courses</span></span><span><b className="text-lg">{count}</b> <span className="text-muted-foreground">followers</span></span></div>
        {user?.id !== instructorId && <Button className="rounded-full" variant={following ? 'outline' : 'default'} disabled={busy} onClick={toggle}>{following ? 'Following' : 'Follow instructor'}</Button>}
      </div>
      <div className="space-y-3">
        <div className="mx-auto aspect-square w-48 overflow-hidden rounded-xl border-4 border-white/70 bg-muted shadow md:w-full">{person?.avatar_url ? <img src={person.avatar_url} alt={name} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center"><Avatar person={person} size={96} /></div>}</div>
        <img src={certificateUrl} alt="Fivesom certificate of completion" className="w-full rounded-lg border border-white/60 shadow" />
        <p className="text-center text-xs text-muted-foreground">Certificate on completion</p>
      </div>
    </div>
    <div className="mt-6"><ShowcaseDisplay userId={instructorId} /></div>
  </section>;
}
