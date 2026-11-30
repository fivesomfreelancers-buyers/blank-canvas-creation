import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import SEO from '@/components/SEO';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Lock, PlayCircle, CheckCircle2, FileText, Plus, X, ArrowLeft, BadgeCheck, Clock } from 'lucide-react';
import { Avatar, usePeople } from '@/components/academy/people';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import LiveSchedule from '@/components/academy/LiveSchedule';
import CourseCommunity from '@/components/academy/CourseCommunity';
import { CourseExams } from '@/components/academy/ExamCenter';
import { db, signedUrl } from '@/lib/academy';
import InstructorCard from '@/components/academy/InstructorCard';

const CourseDetail = () => {
  const { courseId } = useParams();
  const { user } = useAuth();
  const [course, setCourse] = useState<any>(null);
  const [lessons, setLessons] = useState<any[]>([]);
  const [enrollment, setEnrollment] = useState<any>(null);
  const [expanded, setExpanded] = useState<string[]>([]);
  const [showIntro, setShowIntro] = useState(false);
  const [open, setOpen] = useState<{ lesson: any; video: string | null; file: string | null; text: string | null } | null>(null);

  const load = async () => {
    const { data: c } = await db.from('academy_courses').select('*').eq('id', courseId).maybeSingle();
    setCourse(c);
    const { data: l } = await db.from('academy_lessons').select('*').eq('course_id', courseId).order('position');
    setLessons(l ?? []);
    if (l?.length) setExpanded((e) => (e.length ? e : [l[0].module]));
    if (user) {
      const { data: e } = await db.from('academy_enrollments').select('*').eq('course_id', courseId).eq('student_id', user.id).maybeSingle();
      setEnrollment(e);
    }
  };
  useEffect(() => { load(); }, [courseId, user]);

  const instructor = usePeople(course?.instructor_id ? [course.instructor_id] : [])[course?.instructor_id];
  const isOwner = user && course && course.instructor_id === user.id;
  const canWatch = (l: any) => isOwner || enrollment || l.is_preview;

  const enroll = async () => {
    if (!user) { toast.error('Please sign in to enroll'); return; }
    const { error } = await db.from('academy_enrollments').insert({ course_id: courseId, student_id: user.id });
    if (error) { toast.error(error.message); return; }
    toast.success('You are enrolled. Lessons are unlocked.');
    load();
  };

  const openLesson = async (l: any) => {
    if (!canWatch(l)) return;
    const { data, error } = await db.from('academy_lesson_content').select('*').eq('lesson_id', l.id).maybeSingle();
    if (error) { toast.error(error.message); return; }
    setOpen({ lesson: l, video: await signedUrl('academy-lessons', data?.video_path), file: await signedUrl('academy-lessons', data?.attachment_path), text: data?.text_body ?? null });
    if (enrollment && !enrollment.completed_lessons.includes(l.id)) {
      const done = [...enrollment.completed_lessons, l.id];
      await db.from('academy_enrollments').update({ completed_lessons: done }).eq('id', enrollment.id);
      setEnrollment({ ...enrollment, completed_lessons: done });
    }
  };

  if (!course) return <div className="min-h-screen bg-background"><Navbar /><p className="p-10 text-center text-muted-foreground">Course not found.</p></div>;
  const modules = Array.from(new Set(lessons.map((l) => l.module)));
  const free = Number(course.price) === 0;
  const total = lessons.reduce((a, l) => a + (l.duration_minutes || 0), 0);
  const fmt = (n: number) => (n >= 60 ? `${Math.floor(n / 60)}h ${n % 60}m` : `${n}m`);

  const list = (t: string | null) => (t ?? '').split('\n').map((x) => x.replace(/^[-•*\d.)\s]+/, '').trim()).filter(Boolean);
  const Check = ({ items }: { items: string[] }) => <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">{items.map((x, i) => <li key={i} className="flex gap-3 text-sm leading-relaxed"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />{x}</li>)}</ul>;
  const enrollCta = isOwner ? <Button asChild className="w-full rounded-full"><Link to="/academy/studio">Manage in Studio</Link></Button>
    : enrollment ? <p className="text-sm font-semibold text-primary">You are enrolled — {enrollment.completed_lessons.length}/{lessons.length} lessons completed</p>
    : free ? <Button className="w-full rounded-full" size="lg" onClick={enroll}>Enroll Now</Button>
    : <p className="text-sm text-muted-foreground">Paid enrollment opens soon. Preview lessons are available now.</p>;

  return (
    <div className="min-h-screen bg-background">
      <SEO title={`${course.title} — Fivesom Academy`} description={course.short_description} canonical={`/academy/course/${course.id}`} />
      <Navbar />
      <main className="mx-auto grid max-w-6xl gap-10 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0 space-y-12">
          <div className="space-y-5">
            <Link to="/courses" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /> All courses</Link>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{[course.level, course.category, course.language].filter(Boolean).join(' • ')}</p>
            <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-5xl">{course.title}</h1>
            {course.short_description && <p className="text-lg leading-relaxed text-muted-foreground">{course.short_description}</p>}
            <div className="flex flex-wrap items-center gap-5 border-b border-border pb-6">
              <div className="flex items-center gap-3"><Avatar person={instructor} size={44} /><div><p className="flex items-center gap-1 text-sm font-semibold">{instructor?.full_name ?? '…'}<BadgeCheck className="h-4 w-4 text-primary" /></p><p className="text-xs text-muted-foreground">Instructor</p></div></div>
              <span className="hidden h-8 w-px bg-border sm:block" />
              <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground"><PlayCircle className="h-4 w-4" />{lessons.length} lessons</span>
              {total > 0 && <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground"><Clock className="h-4 w-4" />{fmt(total)}</span>}
            </div>
          </div>
          {open && (
            <Card><CardContent className="space-y-3 p-4">
              <h2 className="font-semibold">{open.lesson.title}</h2>
              {open.video && <video src={open.video} controls controlsList="nodownload" className="w-full rounded-lg bg-muted" />}
              {open.text && <p className="whitespace-pre-wrap text-sm">{open.text}</p>}
              {open.file && <a href={open.file} target="_blank" rel="noreferrer" className="inline-flex gap-1 text-sm text-primary"><FileText className="h-4 w-4" /> Open lesson material</a>}
            </CardContent></Card>
          )}
          {list(course.objectives).length > 0 && <section className="space-y-6"><h2 className="text-2xl font-bold tracking-tight sm:text-3xl">What you'll learn</h2><Check items={list(course.objectives)} /></section>}
          {list(course.requirements).length > 0 && <section className="space-y-6"><h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Is this course for you?</h2>
            <div className="rounded-2xl border border-border bg-card p-6 space-y-5"><p className="text-sm text-muted-foreground">Before you start, you should have:</p><Check items={list(course.requirements)} /></div></section>}
          <section className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div><h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Curriculum</h2>
              <p className="mt-1 text-sm text-muted-foreground"><b className="text-foreground">{modules.length}</b> sections · <b className="text-foreground">{lessons.length}</b> lessons{total > 0 && <> · <b className="text-foreground">{fmt(total)}</b> total</>}</p></div>
              {modules.length > 0 && <button className="text-sm font-medium text-muted-foreground hover:text-foreground" onClick={() => setExpanded(expanded.length === modules.length ? [] : modules)}>{expanded.length === modules.length ? 'Collapse all' : 'Expand all'}</button>}
            </div>
            <div className="space-y-3">{modules.map((m, si) => {
              const ls = lessons.filter((l) => l.module === m);
              const isOpen = expanded.includes(m);
              const mins = ls.reduce((a, l) => a + (l.duration_minutes || 0), 0);
              const previews = ls.filter((l) => l.is_preview).length;
              return (
              <div key={m} className="rounded-2xl border border-border bg-card overflow-hidden">
                <button onClick={() => setExpanded(isOpen ? expanded.filter((x) => x !== m) : [...expanded, m])} aria-expanded={isOpen} className="w-full flex items-center gap-4 p-4 text-left hover:bg-muted/40">
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-bold ${isOpen ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground'}`}>{String(si + 1).padStart(2, '0')}</span>
                  <span className="flex-1 min-w-0"><span className="block font-semibold">{m}</span>
                    <span className="block text-xs text-muted-foreground">{ls.length} lessons{mins > 0 && ` · ${fmt(mins)}`}{previews > 0 && <b className="text-foreground"> · {previews} free preview{previews > 1 ? 's' : ''}</b>}</span></span>
                  {isOpen ? <X className="h-4 w-4 text-muted-foreground" /> : <Plus className="h-4 w-4 text-muted-foreground" />}
                </button>
                {isOpen && <ul className="border-t border-border p-2 space-y-1">{ls.map((l, li) => (
                  <li key={l.id}>
                    <button onClick={() => openLesson(l)} disabled={!canWatch(l)} className={`w-full text-left flex items-center gap-3 rounded-xl p-3 disabled:cursor-not-allowed ${canWatch(l) ? 'hover:bg-muted/60' : ''} ${open?.lesson.id === l.id ? 'bg-muted' : ''}`}>
                      <span className="w-6 text-xs text-muted-foreground">{String(li + 1).padStart(2, '0')}</span>
                      {canWatch(l) ? (enrollment?.completed_lessons.includes(l.id) ? <CheckCircle2 className="h-5 w-5 text-primary" /> : <PlayCircle className="h-5 w-5 text-primary" />) : <Lock className="h-5 w-5 text-muted-foreground" />}
                      <span className="flex-1 min-w-0"><span className={`font-medium ${canWatch(l) ? '' : 'text-muted-foreground'}`}>{l.title}</span>{l.is_preview && <span className="ml-2 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground">FREE</span>}{l.description && <span className="block text-xs text-muted-foreground">{l.description}</span>}</span>
                      {l.duration_minutes && <span className="text-xs text-muted-foreground">{l.duration_minutes} min</span>}
                    </button>
                  </li>))}</ul>}
              </div>);
            })}</div>
            {lessons.length === 0 && <p className="text-sm text-muted-foreground">No lessons yet.</p>}
          </section>
          <InstructorCard instructorId={course.instructor_id} />
          {course.description && <section className="space-y-4"><h2 className="text-2xl font-bold tracking-tight sm:text-3xl">About this course</h2><p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">{course.description}</p></section>}
          {(isOwner || enrollment) && <LiveSchedule courseId={course.id} />}
          {(isOwner || enrollment) && <CourseExams courseId={course.id} />}
          {(isOwner || enrollment) && <CourseCommunity courseId={course.id} instructorId={course.instructor_id} />}
        </div>
        <aside className="order-first lg:order-none lg:sticky lg:top-24 lg:self-start">
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            <div className="relative aspect-video bg-muted">
              {showIntro && course.intro_video_url ? <video src={course.intro_video_url} controls autoPlay className="h-full w-full object-cover" />
                : <>{course.thumbnail_url && <img src={course.thumbnail_url} alt="" className="h-full w-full object-cover" />}
                  {course.intro_video_url && <button onClick={() => setShowIntro(true)} className="absolute inset-0 m-auto inline-flex h-11 w-fit items-center gap-2 rounded-full border border-border bg-background/70 px-5 text-sm font-semibold backdrop-blur hover:bg-background/90"><PlayCircle className="h-4 w-4" />Watch preview</button>}</>}
            </div>
            <div className="space-y-5 p-6">
              <div><p className="text-4xl font-bold">{free ? 'Free' : `$${Number(course.price).toFixed(2)}`}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">{course.duration && <span>{course.duration}</span>}{course.level && <span className="rounded-full bg-foreground px-2.5 py-0.5 font-bold uppercase text-background">{course.level}</span>}</div></div>
              {enrollCta}
              <div className="space-y-3 border-t border-border pt-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">What's included</p>
                <ul className="space-y-2.5 text-sm">
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-primary" />{lessons.length} video lessons</li>
                  {total > 0 && <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-primary" />{fmt(total)} of content</li>}
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-primary" />Course community & live classes</li>
                  {course.language && <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-primary" />Taught in {course.language}</li>}
                </ul>
              </div>
            </div>
          </div>
        </aside>
      </main>
      <Footer />
    </div>
  );
};
export default CourseDetail;
