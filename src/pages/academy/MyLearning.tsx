import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import SEO from '@/components/SEO';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { BookOpen, CheckCircle2, MessageSquare, PlayCircle, GraduationCap } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import LiveSchedule from '@/components/academy/LiveSchedule';
import { Avatar, usePeople } from '@/components/academy/people';
import { db } from '@/lib/academy';
import StudentCourseHub from '@/components/academy/StudentCourseHub';

const MyLearning = () => {
  const { user } = useAuth();
  const [rows, setRows] = useState<any[] | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await db.from('academy_enrollments').select('*, academy_courses(id,title,thumbnail_url,instructor_id,level,category)').eq('student_id', user.id).order('created_at', { ascending: false });
      const list = data ?? [];
      setRows(list);
      const ids = list.map((e: any) => e.course_id);
      if (ids.length) {
        const { data: ls } = await db.from('academy_lessons').select('course_id').in('course_id', ids);
        const c: Record<string, number> = {};
        (ls ?? []).forEach((l: any) => { c[l.course_id] = (c[l.course_id] || 0) + 1; });
        setCounts(c);
      }
    })();
  }, [user]);

  const people = usePeople(Array.from(new Set((rows ?? []).map((e) => e.academy_courses?.instructor_id).filter(Boolean))));
  const totalDone = (rows ?? []).reduce((a, e) => a + (e.completed_lessons?.length || 0), 0);
  const finished = (rows ?? []).filter((e) => counts[e.course_id] && e.completed_lessons.length >= counts[e.course_id]).length;

  return (
    <div className="min-h-screen bg-background">
      <SEO title="My Learning — Fivesom Academy" description="Your enrolled courses, lessons, instructors and live classes." canonical="/academy/learning" noindex />
      <Navbar />
      <main className="mx-auto max-w-7xl space-y-10 px-4 pb-8 pt-24 sm:px-6 lg:px-8">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div><p className="flex items-center gap-2 text-sm text-muted-foreground"><GraduationCap className="h-4 w-4" /> Student dashboard</p>
            <h1 className="text-3xl font-bold tracking-tight">Student Studio</h1></div>
          <Button asChild variant="outline"><Link to="/courses">Browse more courses</Link></Button>
        </header>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[{ l: 'Enrolled courses', v: rows?.length ?? 0, i: BookOpen }, { l: 'Lessons completed', v: totalDone, i: PlayCircle }, { l: 'Courses finished', v: finished, i: CheckCircle2 }].map((s) => (
            <Card key={s.l}><CardContent className="flex items-center gap-3 p-5"><s.i className="h-8 w-8 text-primary" /><div><p className="text-2xl font-bold">{s.v}</p><p className="text-sm text-muted-foreground">{s.l}</p></div></CardContent></Card>
          ))}
        </div>

        <section>
          <h2 className="mb-4 text-xl font-bold">My courses</h2>
          {rows === null ? <p className="text-muted-foreground">Loading…</p> : rows.length === 0 ? (
            <Card><CardContent className="p-10 text-center text-muted-foreground">You have not enrolled in a course yet. <Link to="/courses" className="font-semibold text-primary">Find a course</Link></CardContent></Card>
          ) : (
            <div className="grid gap-4">
              {rows.map((e) => {
                const c = e.academy_courses; const total = counts[e.course_id] || 0; const done = e.completed_lessons?.length || 0;
                const pct = total ? Math.min(100, Math.round((done / total) * 100)) : 0; const ins = people[c?.instructor_id];
                return (
                  <Card key={e.id} className="overflow-hidden"><div className="flex flex-col sm:flex-row">
                    {c?.thumbnail_url ? <img src={c.thumbnail_url} alt="" className="aspect-video w-full object-cover sm:w-48" /> : <div className="flex aspect-video items-center justify-center bg-muted sm:w-48"><PlayCircle className="h-8 w-8 text-muted-foreground" /></div>}
                    <CardContent className="flex-1 space-y-3 p-4">
                      <p className="font-semibold line-clamp-2">{c?.title}</p>
                      {ins && <div className="flex items-center gap-2 text-sm"><Avatar person={ins} size={26} /><span>{ins.full_name}</span></div>}
                      <div><div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full bg-primary" style={{ width: `${pct}%` }} /></div>
                        <p className="mt-1 text-xs text-muted-foreground">{done} of {total} lessons · {pct}%</p></div>
                      <div className="flex flex-wrap gap-2">
                        <Button asChild size="sm"><Link to={`/academy/course/${e.course_id}`}>{done ? 'Continue learning' : 'Start learning'}</Link></Button>
                        <Button asChild size="sm" variant="outline"><Link to={`/academy/course/${e.course_id}#community`}><MessageSquare className="h-4 w-4" /> Community</Link></Button>
                      </div>
                    </CardContent></div>
                    {user && <div className="border-t border-border p-4"><StudentCourseHub courseId={e.course_id} userId={user.id} completed={e.completed_lessons ?? []} /></div>}
                  </Card>
                );
              })}
            </div>
          )}
        </section>
        <LiveSchedule />
      </main>
      <Footer />
    </div>
  );
};
export default MyLearning;
