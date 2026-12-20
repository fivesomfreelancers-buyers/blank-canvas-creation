import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import SEO from '@/components/SEO';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { BookOpen, CheckCircle2, ChevronRight, GraduationCap, Lock, Menu, MessageSquare, PlayCircle, Trophy, Users, Video } from 'lucide-react';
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
  const [menuOpen, setMenuOpen] = useState(false);
  const currentSection = sections.find((section) => section.id === view)!;
  const selectView = (id: string) => { setView(id); setMenuOpen(false); };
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

  const workspaceNav = <nav className="flex flex-col gap-1.5" aria-label="Student Studio">
    {sections.map((section) => <Button key={section.id} variant={view === section.id ? 'secondary' : 'ghost'} aria-current={view === section.id ? 'page' : undefined} className={`h-12 w-full justify-start gap-3 rounded-xl ${view === section.id ? 'text-primary' : ''}`} onClick={() => selectView(section.id)}><section.icon className="h-5 w-5 shrink-0" />{section.label}</Button>)}
  </nav>;
  const coursePanel = <>
          <h2 className="mb-3 text-sm font-semibold">My courses <span className="text-muted-foreground">({rows?.length ?? 0})</span></h2>
          {rows === null && <p className="text-sm text-muted-foreground">Loading courses…</p>}
          <div className="mb-5 space-y-2">{rows?.map((row) => <Button key={row.id} variant="outline" className={`h-auto w-full justify-start gap-3 whitespace-normal p-3 text-left ${row.course_id === courseId ? 'border-primary bg-primary/5' : ''}`} onClick={() => { setParams((previous) => { const updated = new URLSearchParams(previous); updated.set('course', row.course_id); return updated; }); setView('plan'); setMenuOpen(false); }}>
            {row.academy_courses?.thumbnail_url ? <img src={row.academy_courses.thumbnail_url} alt="" className="h-12 w-16 shrink-0 rounded object-cover" /> : <BookOpen className="h-6 w-6 shrink-0 text-primary" />}
            <span className="min-w-0"><span className="line-clamp-2 text-sm font-semibold">{row.academy_courses?.title}</span><span className="mt-1 block text-xs text-muted-foreground">{row.academy_courses?.level || 'Course'}</span></span>
          </Button>)}</div>
          {course && view === 'plan' && <><div className="mb-3 flex items-center justify-between border-t border-border pt-4"><h2 className="text-sm font-semibold">Lessons</h2><span className="text-xs text-muted-foreground">{done}/{lessons?.length ?? 0}</span></div>
            <div className="space-y-1">{lessons === null ? <p className="text-sm text-muted-foreground">Loading lessons…</p> : lessons.map((row, index) => {
              const unlocked = lessonUnlocked(lessons, completed, row.id); const finished = completed.includes(row.id);
              return <Button key={row.id} disabled={!unlocked} variant="ghost" className={`h-auto w-full items-start justify-start gap-2 whitespace-normal px-3 py-3 text-left disabled:opacity-60 ${lessonId === row.id ? 'bg-primary/10 text-primary' : ''}`} onClick={() => { setLessonId(row.id); setView('plan'); setMenuOpen(false); }}>
                <span className="mt-0.5 w-4 shrink-0 text-xs text-muted-foreground">{index + 1}</span><span className="min-w-0 flex-1"><span className="block text-sm">{row.title}</span><span className="mt-1 block text-xs text-muted-foreground">{row.module}{row.duration_minutes ? ` · ${row.duration_minutes} min` : ''}</span></span>
                {finished ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> : unlocked ? <PlayCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> : <Lock className="mt-0.5 h-4 w-4 shrink-0" />}
              </Button>;
            })}</div>
          </>}
  </>;

  return <div className="min-h-screen bg-background text-foreground">
    <SEO title="Student Studio — Fivesom Academy" description="Your courses, lessons, instructors and live classes." canonical="/academy/learning" noindex />
    <Navbar />
    <main className="px-4 pb-8 pt-20 sm:px-5 sm:pt-24 lg:pl-[264px] lg:pr-6">
      <header className="mb-4 hidden flex-wrap items-center justify-between gap-3 border-b border-border pb-4 lg:flex">
        <div className="flex items-center gap-3"><GraduationCap className="h-8 w-8 text-primary" /><div><h1 className="text-2xl font-bold">Student Studio</h1><p className="text-xs text-muted-foreground">Fivesom Academy</p></div></div>
        <Button asChild variant="outline" size="sm"><Link to="/courses">Browse courses<ChevronRight className="h-4 w-4" /></Link></Button>
      </header>
      <div className="sticky top-16 z-10 mb-4 flex items-center gap-3 rounded-2xl border border-border bg-card p-2 shadow-sm lg:hidden">
        <Button variant="secondary" size="icon" className="h-11 w-11 shrink-0 rounded-xl" aria-label="Open learning menu" onClick={() => setMenuOpen(true)}><Menu className="h-5 w-5" /></Button>
        <div className="min-w-0 flex-1"><p className="text-sm font-semibold">{currentSection.label}</p><p className="truncate text-xs text-muted-foreground">{course?.title || 'Choose your course'}</p></div>
        <Button variant="outline" size="sm" className="shrink-0" onClick={() => setMenuOpen(true)}>Courses</Button>
      </div>
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="flex w-[88vw] max-w-sm flex-col gap-5 px-4 pb-6 pt-6">
          <SheetHeader className="pr-6 text-left"><SheetTitle className="flex items-center gap-2"><GraduationCap className="h-6 w-6 text-primary" />Student Studio</SheetTitle><SheetDescription>Choose a section, course or lesson.</SheetDescription></SheetHeader>
          <div className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain pr-1">
            {workspaceNav}
            <div className="border-t border-border pt-5">{coursePanel}</div>
            {course && <div className="rounded-xl bg-muted p-4"><p className="text-sm font-semibold">Your progress</p><p className="mt-1 text-xs text-muted-foreground">{done} / {lessons?.length ?? 0} lessons completed</p><Progress value={percent} className="mt-3 h-2" /><p className="mt-2 text-xs font-semibold text-primary">{percent}% completed</p></div>}
          </div>
        </SheetContent>
      </Sheet>
      {error && <p role="alert" className="mb-4 rounded-lg border border-destructive/30 p-4 text-sm text-destructive">{error}</p>}
      <div className="grid min-w-0 gap-4 lg:grid-cols-[270px_minmax(0,1fr)] xl:grid-cols-[300px_minmax(0,1fr)]">
        <aside className="hidden min-w-0 border-border lg:block lg:fixed lg:bottom-0 lg:left-0 lg:top-16 lg:z-10 lg:w-60 lg:overflow-y-auto lg:border-r lg:bg-card lg:p-4 lg:pt-8">
          <p className="mb-3 text-xs font-semibold uppercase text-muted-foreground">Learning workspace</p>
          {workspaceNav}
          <div className="mt-6 hidden border-t border-border pt-5 lg:block"><p className="text-sm font-medium">Your progress</p><p className="mt-1 text-xs text-muted-foreground">{done} / {lessons?.length ?? 0} lessons completed</p><Progress value={percent} className="mt-3 h-2" /><p className="mt-2 text-xs font-semibold text-primary">{percent}% completed</p></div>
        </aside>
        <aside className="hidden min-w-0 lg:block lg:sticky lg:top-24 lg:max-h-[calc(100dvh-115px)] lg:overflow-y-auto lg:pr-1">
          {coursePanel}
        </aside>
        <div className="min-w-0 space-y-4 rounded-2xl border border-border bg-card p-4 sm:p-5">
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
