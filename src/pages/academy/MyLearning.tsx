import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import SEO from '@/components/SEO';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { BookOpen, CheckCircle2, ChevronRight, GraduationCap, LayoutDashboard, Lock, MessageSquare, PlayCircle, Trophy, Users, Video } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Avatar, usePeople } from '@/components/academy/people';
import { db } from '@/lib/academy';
import { lessonUnlocked, orderedLessons } from '@/lib/lessonProgress';
import StudentCourseHub from '@/components/academy/StudentCourseHub';
import LessonPlayer from '@/components/academy/LessonPlayer';

const sections = [
  { id: 'plan', label: 'My learning', icon: BookOpen },
  { id: 'people', label: 'Instructor & students', icon: Users },
  { id: 'community', label: 'Course chat', icon: MessageSquare },
  { id: 'live', label: 'Live classes', icon: Video },
  { id: 'exams', label: 'Exams & results', icon: Trophy },
];

export default function MyLearning() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const [rows, setRows] = useState<any[] | null>(null);
  const [lessons, setLessons] = useState<any[] | null>(null);
  const [error, setError] = useState('');
  const [lessonId, setLessonId] = useState('');
  const [view, setView] = useState('plan');
  const courseId = params.get('course') || rows?.[0]?.course_id;
  const enrollment = rows?.find((row) => row.course_id === courseId);
  const course = enrollment?.academy_courses;
  const completed: string[] = enrollment?.completed_lessons ?? [];
  const people = usePeople(course?.instructor_id ? [course.instructor_id] : []);
  const instructor = people[course?.instructor_id];
  const lesson = lessons?.find((row) => row.id === lessonId);
  const done = lessons?.filter((row) => completed.includes(row.id)).length ?? 0;
  const percent = lessons?.length ? Math.round(done / lessons.length * 100) : 0;

  useEffect(() => {
    if (!user) return;
    let active = true;
    db.from('academy_enrollments').select('*, academy_courses(id,title,thumbnail_url,instructor_id,level,category)').eq('student_id', user.id).order('created_at', { ascending: false })
      .then(({ data, error: failure }: any) => {
        if (!active) return;
        if (failure) { setError(failure.message); setRows([]); } else setRows(data ?? []);
      });
    return () => { active = false; };
  }, [user]);

  useEffect(() => {
    if (!courseId) return;
    let active = true;
    setLessons(null); setLessonId('');
    db.from('academy_lessons').select('*').eq('course_id', courseId).order('position').order('id')
      .then(({ data, error: failure }: any) => {
        if (!active) return;
        if (failure) { setError(failure.message); setLessons([]); return; }
        const list = orderedLessons<any>(data ?? []);
        setLessons(list);
        const saved = rows?.find((row) => row.course_id === courseId)?.completed_lessons ?? [];
        setLessonId(list.find((row) => !saved.includes(row.id) && lessonUnlocked(list, saved, row.id))?.id ?? list[0]?.id ?? '');
      });
    return () => { active = false; };
  }, [courseId]);

  const completeLesson = async () => {
    if (!enrollment || !lesson) return;
    const updated = [...new Set([...completed, lesson.id])];
    const { data, error: failure } = await db.from('academy_enrollments').update({ completed_lessons: updated }).eq('id', enrollment.id).select().single();
    if (failure) throw new Error(failure.message);
    if (!data) throw new Error('Progress could not be saved. Please try again.');
    setRows((current) => current?.map((row) => row.id === data.id ? { ...row, ...data } : row) ?? []);
  };
  const next = lessons?.find((row) => !completed.includes(row.id) && lessonUnlocked(lessons, completed, row.id));

  return <div className="min-h-screen bg-background text-foreground">
    <SEO title="Student Studio — Fivesom Academy" description="Your courses, lessons, instructors and live classes." canonical="/academy/learning" noindex />
    <Navbar />
    <main className="mx-auto max-w-[1800px] px-3 pb-6 pt-24 sm:px-5">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div className="flex items-center gap-3"><GraduationCap className="h-8 w-8 text-primary" /><div><h1 className="text-2xl font-bold">Student Studio</h1><p className="text-xs text-muted-foreground">Fivesom Academy</p></div></div>
        <Button asChild variant="outline" size="sm"><Link to="/courses">Browse courses<ChevronRight className="h-4 w-4" /></Link></Button>
      </header>
      {error && <p role="alert" className="mb-4 rounded-lg border border-destructive/30 p-4 text-sm text-destructive">{error}</p>}
      <div className="grid min-w-0 gap-4 lg:grid-cols-[200px_270px_minmax(0,1fr)] xl:grid-cols-[220px_300px_minmax(0,1fr)]">
        <aside className="min-w-0 border-border lg:sticky lg:top-24 lg:h-[calc(100dvh-115px)] lg:border-r lg:pr-4">
          <p className="mb-3 text-xs font-semibold uppercase text-muted-foreground">Learning workspace</p>
          <nav className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible" aria-label="Student Studio">
            {sections.map((section) => <Button key={section.id} variant={view === section.id ? 'secondary' : 'ghost'} className={`h-11 shrink-0 justify-start gap-3 lg:w-full ${view === section.id ? 'text-primary' : ''}`} onClick={() => setView(section.id)}><section.icon className="h-4 w-4 shrink-0" />{section.label}</Button>)}
            <Button asChild variant="ghost" className="h-11 shrink-0 justify-start gap-3 lg:mt-4"><Link to="/dashboard"><LayoutDashboard className="h-4 w-4" />Dashboard</Link></Button>
          </nav>
          <div className="mt-6 hidden border-t border-border pt-5 lg:block"><p className="text-sm font-medium">Your progress</p><p className="mt-1 text-xs text-muted-foreground">{done} / {lessons?.length ?? 0} lessons completed</p><Progress value={percent} className="mt-3 h-2" /><p className="mt-2 text-xs font-semibold text-primary">{percent}% completed</p></div>
        </aside>
        <aside className="min-w-0 lg:sticky lg:top-24 lg:max-h-[calc(100dvh-115px)] lg:overflow-y-auto lg:pr-1">
          <h2 className="mb-3 text-sm font-semibold">My courses <span className="text-muted-foreground">({rows?.length ?? 0})</span></h2>
          {rows === null && <p className="text-sm text-muted-foreground">Loading courses…</p>}
          <div className="mb-5 space-y-2">{rows?.map((row) => <Button key={row.id} variant="outline" className={`h-auto w-full justify-start gap-3 whitespace-normal p-3 text-left ${row.course_id === courseId ? 'border-primary bg-primary/5' : ''}`} onClick={() => { setParams({ course: row.course_id }); setView('plan'); }}>
            {row.academy_courses?.thumbnail_url ? <img src={row.academy_courses.thumbnail_url} alt="" className="h-12 w-16 shrink-0 rounded object-cover" /> : <BookOpen className="h-6 w-6 shrink-0 text-primary" />}
            <span className="min-w-0"><span className="line-clamp-2 text-sm font-semibold">{row.academy_courses?.title}</span><span className="mt-1 block text-xs text-muted-foreground">{row.academy_courses?.level || 'Course'}</span></span>
          </Button>)}</div>
          {course && <><div className="mb-3 flex items-center justify-between border-t border-border pt-4"><h2 className="text-sm font-semibold">Lessons</h2><span className="text-xs text-muted-foreground">{done}/{lessons?.length ?? 0}</span></div>
            <div className="max-h-72 space-y-1 overflow-y-auto lg:max-h-none">{lessons === null ? <p className="text-sm text-muted-foreground">Loading lessons…</p> : lessons.map((row, index) => {
              const unlocked = lessonUnlocked(lessons, completed, row.id); const finished = completed.includes(row.id);
              return <Button key={row.id} disabled={!unlocked} variant="ghost" className={`h-auto w-full items-start justify-start gap-2 whitespace-normal px-3 py-3 text-left disabled:opacity-60 ${lessonId === row.id ? 'bg-primary/10 text-primary' : ''}`} onClick={() => { setLessonId(row.id); setView('plan'); }}>
                <span className="mt-0.5 w-4 shrink-0 text-xs text-muted-foreground">{index + 1}</span><span className="min-w-0 flex-1"><span className="block text-sm">{row.title}</span><span className="mt-1 block text-xs text-muted-foreground">{row.module}{row.duration_minutes ? ` · ${row.duration_minutes} min` : ''}</span></span>
                {finished ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> : unlocked ? <PlayCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> : <Lock className="mt-0.5 h-4 w-4 shrink-0" />}
              </Button>;
            })}</div>
          </>}
        </aside>
        <div className="min-w-0 space-y-4">
          {course ? <>
            <header className="flex flex-wrap items-start justify-between gap-4"><div className="min-w-0 flex-1"><h2 className="break-words text-xl font-bold">{course.title}</h2>{instructor && <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground"><Avatar person={instructor} size={26} /><span>{instructor.full_name} · Instructor</span></div>}</div><span className="text-xs font-medium text-primary">{percent}% complete</span></header>
            {view === 'plan' ? lesson ? <><LessonPlayer key={lesson.id} lesson={lesson} completed={completed.includes(lesson.id)} onComplete={completeLesson} />
              {completed.includes(lesson.id) && next && <div className="flex justify-end"><Button onClick={() => setLessonId(next.id)}>Next lesson<ChevronRight className="h-4 w-4" /></Button></div>}
              {lessons?.length && done === lessons.length ? <p className="flex items-center gap-2 text-sm font-medium text-primary"><CheckCircle2 className="h-5 w-5" />Course completed</p> : null}
            </> : <p className="p-8 text-sm text-muted-foreground">{lessons === null ? 'Loading…' : 'No lessons have been added yet.'}</p>
              : user && <StudentCourseHub key={courseId} courseId={courseId} userId={user.id} completed={completed} view={view} />}
          </> : <div className="flex min-h-80 flex-col items-center justify-center gap-4 text-center"><BookOpen className="h-10 w-10 text-primary" /><h2 className="text-xl font-semibold">{rows === null ? 'Loading your courses…' : 'Your learning starts here'}</h2>{rows !== null && <Button asChild><Link to="/courses">Find a course</Link></Button>}</div>}
        </div>
      </div>
    </main>
  </div>;
}
