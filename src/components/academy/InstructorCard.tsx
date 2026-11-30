import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { db } from '@/lib/academy';
import { toast } from 'sonner';
import { Avatar, usePeople } from './people';

export default function InstructorCard({ instructorId }: { instructorId: string }) {
  const { user } = useAuth();
  const person = usePeople([instructorId])[instructorId];
  const [count, setCount] = useState(0);
  const [following, setFollowing] = useState(false);
  const [busy, setBusy] = useState(false);
  const load = async () => {
    const { data } = await db.rpc('academy_follower_count', { _instructor: instructorId });
    setCount(data ?? 0);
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
  return <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4">
    <Avatar person={person} size={52} />
    <div className="min-w-0 flex-1"><p className="text-xs text-muted-foreground">Instructor</p><p className="truncate font-semibold">{person?.full_name ?? '…'}</p><p className="text-xs text-muted-foreground">{count} follower{count === 1 ? '' : 's'}</p></div>
    {user?.id !== instructorId && <Button size="sm" variant={following ? 'outline' : 'default'} disabled={busy} onClick={toggle}>{following ? 'Following' : 'Follow'}</Button>}
  </div>;
}
