import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { db } from '@/lib/academy';
import { toast } from 'sonner';
import { Avatar, usePeople } from './people';
import { ShowcaseEditor } from './InstructorShowcase';
import CertificateMaker from './CertificateMaker';

export default function InstructorProfile({ userId, courses }: { userId: string; courses: any[] }) {
  const [form, setForm] = useState({ full_name: '', bio: '', profile_image_url: '' });
  const [followers, setFollowers] = useState<{ follower_id: string; created_at: string }[]>([]);
  const [comments, setComments] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);
  const people = usePeople([userId, ...followers.map(f => f.follower_id), ...comments.map(c => c.author_id)]);
  useEffect(() => {
    db.from('profiles').select('full_name,bio,profile_image_url').eq('id', userId).maybeSingle().then(({ data }: any) => data && setForm({ full_name: data.full_name ?? '', bio: data.bio ?? '', profile_image_url: data.profile_image_url ?? '' }));
    db.from('academy_instructor_follows').select('follower_id,created_at').eq('instructor_id', userId).order('created_at', { ascending: false }).then(({ data }: any) => setFollowers(data ?? []));
  }, [userId]);
  useEffect(() => {
    const ids = courses.map(c => c.id);
    if (!ids.length) return;
    db.from('academy_community_posts').select('id,course_id,author_id,body,created_at').in('course_id', ids).neq('author_id', userId).order('created_at', { ascending: false }).limit(30).then(({ data }: any) => setComments(data ?? []));
  }, [courses, userId]);
  const save = async () => {
    setSaving(true);
    const { error } = await db.from('profiles').update({ full_name: form.full_name.trim(), bio: form.bio.trim() }).eq('id', userId);
    setSaving(false);
    if (error) toast.error('Could not save your profile.'); else toast.success('Profile saved');
  };
  const title = (id: string) => courses.find(c => c.id === id)?.title ?? 'Course';
  return <div className="grid gap-5 xl:grid-cols-2">
    <div className="xl:col-span-2"><ShowcaseEditor userId={userId} /></div>
    <div className="xl:col-span-2"><CertificateMaker /></div>
    <div className="space-y-4 rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center gap-4"><Avatar person={people[userId]} size={72} /><div><p className="text-lg font-bold">{form.full_name || 'Your name'}</p><p className="text-sm text-muted-foreground">{followers.length} followers · {courses.length} courses</p></div></div>
      <div className="space-y-1.5"><Label>Name</Label><Input value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} /></div>
      <div className="space-y-1.5"><Label>About you</Label><Textarea rows={4} value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} /></div>
      <p className="text-xs text-muted-foreground">Your photo comes from your main profile settings.</p>
      <Button onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save profile'}</Button>
    </div>
    <div className="space-y-5">
      <div className="rounded-2xl border border-border bg-card p-5"><h2 className="mb-3 font-bold">Followers ({followers.length})</h2>
        {followers.length === 0 ? <p className="text-sm text-muted-foreground">No followers yet.</p> : <ul className="space-y-2">{followers.map(f => <li key={f.follower_id} className="flex items-center gap-3"><Avatar person={people[f.follower_id]} size={32} /><span className="flex-1 text-sm font-medium">{people[f.follower_id]?.full_name ?? 'Member'}</span><span className="text-xs text-muted-foreground">{new Date(f.created_at).toLocaleDateString()}</span></li>)}</ul>}</div>
      <div className="rounded-2xl border border-border bg-card p-5"><h2 className="mb-3 font-bold">Recent comments</h2>
        {comments.length === 0 ? <p className="text-sm text-muted-foreground">No comments yet.</p> : <ul className="space-y-3">{comments.map(c => <li key={c.id} className="flex gap-3"><Avatar person={people[c.author_id]} size={32} /><div className="min-w-0"><p className="text-sm font-medium">{people[c.author_id]?.full_name ?? 'Student'} <span className="text-xs font-normal text-muted-foreground">· {title(c.course_id)}</span></p><p className="whitespace-pre-wrap break-words text-sm">{c.body}</p></div></li>)}</ul>}</div>
    </div>
  </div>;
}
