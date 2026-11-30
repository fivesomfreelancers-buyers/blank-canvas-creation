import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CheckCircle2, Circle, PlayCircle, Users, MessageSquare, Video, Trophy } from 'lucide-react';
import { Avatar } from '@/components/academy/people';
import { db } from '@/lib/academy';

type Member = { id: string; full_name: string | null; avatar_url: string | null; is_instructor: boolean };

export default function StudentCourseHub({ courseId, userId, completed }: { courseId: string; userId: string; completed: string[] }) {
  const [lessons, setLessons] = useState<any[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [posts, setPosts] = useState<any[]>([]);
  const [lives, setLives] = useState<any[]>([]);
  const [games, setGames] = useState<any[]>([]);
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);

  const loadPosts = async () => { const { data } = await db.from('academy_community_posts').select('*').eq('course_id', courseId).order('created_at', { ascending: false }).limit(100); setPosts(data ?? []); };
  useEffect(() => {
    db.from('academy_lessons').select('id,title,module,position,duration_minutes').eq('course_id', courseId).order('position').then(({ data }: any) => setLessons(data ?? []));
    db.rpc('academy_course_classmates', { _course: courseId }).then(({ data }: any) => setMembers(data ?? []));
    db.from('academy_live_sessions').select('*').eq('course_id', courseId).order('starts_at', { ascending: false }).limit(20).then(({ data }: any) => setLives(data ?? []));
    db.rpc('academy_exam_course_games', { _course: courseId }).then(({ data }: any) => setGames(data ?? []));
    loadPosts();
    const ch = db.channel(`hub-${courseId}-${Math.random().toString(36).slice(2)}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'academy_community_posts', filter: `course_id=eq.${courseId}` }, loadPosts).subscribe();
    return () => { db.removeChannel(ch); };
  }, [courseId]);

  const byId = Object.fromEntries(members.map((m) => [m.id, m]));
  const send = async () => {
    if (!body.trim()) return; setBusy(true);
    const { error } = await db.from('academy_community_posts').insert({ course_id: courseId, author_id: userId, body: body.trim() });
    setBusy(false); if (error) return toast.error(error.message); setBody(''); loadPosts();
  };
  const person = (m?: Member) => m ? { id: m.id, full_name: m.full_name || 'Member', avatar_url: m.avatar_url } : undefined;
  const now = Date.now();

  return (
    <Tabs defaultValue="plan" className="mt-4">
      <TabsList className="flex h-auto flex-wrap justify-start">
        <TabsTrigger value="plan">Plan</TabsTrigger>
        <TabsTrigger value="people"><Users className="mr-1 h-4 w-4" />People ({members.length})</TabsTrigger>
        <TabsTrigger value="community"><MessageSquare className="mr-1 h-4 w-4" />Comments</TabsTrigger>
        <TabsTrigger value="live"><Video className="mr-1 h-4 w-4" />Live</TabsTrigger>
        <TabsTrigger value="exams"><Trophy className="mr-1 h-4 w-4" />Exams</TabsTrigger>
      </TabsList>

      <TabsContent value="plan" className="space-y-2">
        {lessons.length === 0 ? <p className="text-sm text-muted-foreground">No lessons yet.</p> : lessons.map((l, i) => {
          const done = completed.includes(l.id);
          return <Link key={l.id} to={`/academy/course/${courseId}`} className="flex items-center gap-3 rounded-lg border border-border p-3 text-sm hover:bg-muted/50">
            {done ? <CheckCircle2 className="h-5 w-5 text-primary" /> : <Circle className="h-5 w-5 text-muted-foreground" />}
            <span className="flex-1"><span className="text-muted-foreground">{l.module} · </span>{i + 1}. {l.title}</span>
            {l.duration_minutes && <span className="text-xs text-muted-foreground">{l.duration_minutes} min</span>}
          </Link>;
        })}
      </TabsContent>

      <TabsContent value="people" className="grid gap-2 sm:grid-cols-2">
        {members.map((m) => <div key={m.id + String(m.is_instructor)} className="flex items-center gap-3 rounded-lg border border-border p-3">
          <Avatar person={person(m)} size={36} /><div className="min-w-0"><p className="truncate text-sm font-medium">{m.full_name || 'Member'}{m.id === userId && ' (you)'}</p>
          <p className="text-xs text-muted-foreground">{m.is_instructor ? 'Instructor' : 'Student'}</p></div></div>)}
      </TabsContent>

      <TabsContent value="community" className="space-y-3">
        <div className="space-y-2"><Textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write a comment or question for your instructor and classmates…" maxLength={2000} />
          <Button size="sm" onClick={send} disabled={busy || !body.trim()}>Post comment</Button></div>
        {posts.length === 0 ? <p className="text-sm text-muted-foreground">No comments yet.</p> : posts.map((p) => {
          const m = byId[p.author_id];
          return <div key={p.id} className="flex gap-3 rounded-lg border border-border p-3"><Avatar person={person(m) ?? { id: p.author_id, full_name: 'Member', avatar_url: null }} size={32} />
            <div className="min-w-0 flex-1"><p className="text-xs text-muted-foreground"><span className="font-semibold text-foreground">{m?.full_name || 'Member'}</span>{m?.is_instructor && ' · Instructor'} · {new Date(p.created_at).toLocaleString()}</p>
            <p className="mt-1 whitespace-pre-wrap text-sm">{p.body}</p></div></div>;
        })}
      </TabsContent>

      <TabsContent value="live" className="space-y-2">
        {lives.length === 0 ? <p className="text-sm text-muted-foreground">No live classes yet. You will see classes your instructor invites you to here.</p> : lives.map((s) => {
          const start = new Date(s.starts_at).getTime(); const end = start + (s.duration_minutes || 60) * 60000;
          const state = now > end ? 'Ended' : now >= start - 10 * 60000 ? 'Live now' : 'Upcoming';
          return <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-3">
            <div><p className="text-sm font-medium">{s.title}</p><p className="text-xs text-muted-foreground">{new Date(s.starts_at).toLocaleString()} · {s.duration_minutes} min · {state}</p></div>
            {state !== 'Ended' && <Button asChild size="sm" variant={state === 'Live now' ? 'default' : 'outline'}><Link to={`/academy/classroom/${s.id}`}><PlayCircle className="h-4 w-4" /> Join</Link></Button>}
          </div>;
        })}
      </TabsContent>

      <TabsContent value="exams" className="space-y-2">
        {games.length === 0 ? <p className="text-sm text-muted-foreground">No exams yet.</p> : games.map((g) => <div key={g.id} className="flex items-center justify-between gap-3 rounded-lg border border-border p-3">
          <div><p className="text-sm font-medium">{g.title}</p><p className="text-xs text-muted-foreground">{new Date(g.created_at).toLocaleString()} · {g.phase}</p></div>
          <Button asChild size="sm" variant="outline"><Link to={`/academy/exam/${g.id}`}>{g.phase === 'finished' ? 'Results' : 'Join'}</Link></Button></div>)}
      </TabsContent>
    </Tabs>
  );
}
