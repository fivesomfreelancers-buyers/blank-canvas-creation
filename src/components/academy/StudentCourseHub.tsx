import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CheckCircle2, Circle, PlayCircle, Users, MessageSquare, Video, Trophy } from 'lucide-react';
import { Avatar } from '@/components/academy/people';
import CourseChat from '@/components/academy/CourseChat';
import { db } from '@/lib/academy';

type Member = { id: string; full_name: string | null; avatar_url: string | null; is_instructor: boolean };

export default function StudentCourseHub({ courseId, userId, completed, view }: { courseId: string; userId: string; completed: string[]; view?: string }) {
  const [lessons, setLessons] = useState<any[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [lives, setLives] = useState<any[]>([]);
  const [games, setGames] = useState<any[]>([]);

  useEffect(() => {
    db.from('academy_lessons').select('id,title,module,position,duration_minutes').eq('course_id', courseId).order('position').then(({ data }: any) => setLessons(data ?? []));
    db.rpc('academy_course_classmates', { _course: courseId }).then(({ data }: any) => setMembers(data ?? []));
    db.from('academy_live_sessions').select('*').eq('course_id', courseId).order('starts_at', { ascending: false }).limit(20).then(({ data }: any) => setLives(data ?? []));
    db.rpc('academy_exam_course_games', { _course: courseId }).then(({ data }: any) => setGames(data ?? []));
  }, [courseId]);

  const person = (m?: Member) => m ? { id: m.id, full_name: m.full_name || 'Member', avatar_url: m.avatar_url } : undefined;
  const now = Date.now();

  return (
    <Tabs value={view} defaultValue="plan" className="min-w-0">
      <TabsList className={view ? 'hidden' : 'flex h-auto flex-wrap justify-start'}>
        <TabsTrigger value="plan">Plan</TabsTrigger>
        <TabsTrigger value="people"><Users className="mr-1 h-4 w-4" />People ({members.length})</TabsTrigger>
        <TabsTrigger value="community"><MessageSquare className="mr-1 h-4 w-4" />Chat</TabsTrigger>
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

      <TabsContent value="community">
        <CourseChat
          courseId={courseId}
          userId={userId}
          instructorId={members.find((member) => member.is_instructor)?.id}
        />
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
