import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import SEO from '@/components/SEO';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2, Trash2, Video, MessagesSquare, LayoutGrid, GraduationCap, ChevronDown, Users, Crown, BookOpen, FilePlus2, Layers, Eye, ClipboardList, Wallet, ArrowUpRight, Wifi } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import LiveCenter from '@/components/academy/LiveCenter';
import ExamCenter from '@/components/academy/ExamCenter';
import InstructorProfile from '@/components/academy/InstructorProfile';
import CourseChat from '@/components/academy/CourseChat';
import { ACADEMY_PLANS, courseLimit, db, uploadAcademyFile, uploadPublicCourseMedia, videoDurationSeconds } from '@/lib/academy';

const emptyCourse = { title: '', short_description: '', description: '', category: '', language: 'English', level: 'Beginner', price: '0', duration: '', objectives: '', requirements: '' };

const InstructorStudio = () => {
  const [view, setView] = useState('overview');
  const [open, setOpen] = useState<Record<string, boolean>>({ courses: true });
  const { user } = useAuth();
  const [plan, setPlan] = useState<string | null | undefined>(undefined);
  const [courses, setCourses] = useState<any[]>([]);
  const [students, setStudents] = useState<Record<string, number>>({});
  const [form, setForm] = useState<any>(emptyCourse);
  const [thumb, setThumb] = useState<File | null>(null);
  const [intro, setIntro] = useState<File | null>(null);
  const [selected, setSelected] = useState<any>(null);
  const [lessons, setLessons] = useState<any[]>([]);
  const [lf, setLf] = useState<any>({ module: 'Module 1', title: '', description: '', duration: '', text: '', preview: false });
  const [lv, setLv] = useState<File | null>(null);
  const [la, setLa] = useState<File | null>(null);
  const [busy, setBusy] = useState('');
  const [lives, setLives] = useState<any[]>([]);
  const [lvf, setLvf] = useState<any>({ course_id: '', title: '', starts_at: '', duration: '60', meeting_url: '', notes: '' });
  const [cc, setCc] = useState('');
  const loadLives = async () => { if (!user) return; const { data } = await db.from('academy_live_sessions').select('*').eq('instructor_id', user.id).order('starts_at'); setLives(data ?? []); };
  useEffect(() => { loadLives(); }, [user]);
  const addLive = async () => {
    if (!user || !lvf.course_id || !lvf.title.trim() || !lvf.starts_at) { toast.error('Course, title and start time are required.'); return; }
    const { error } = await db.from('academy_live_sessions').insert({ course_id: lvf.course_id, instructor_id: user.id, title: lvf.title, starts_at: new Date(lvf.starts_at).toISOString(), duration_minutes: parseInt(lvf.duration) || 60, notes: lvf.notes || null });
    if (error) toast.error(error.message); else { toast.success('Live class scheduled'); setLvf({ ...lvf, title: '', starts_at: '', meeting_url: '', notes: '' }); loadLives(); }
  };
  const load = async () => {
    if (!user) return;
    const { data: p } = await db.rpc('is_approved_instructor', { _uid: user.id });
    setPlan(p ?? null);
    const { data } = await db.from('academy_courses').select('*').eq('instructor_id', user.id).order('created_at');
    setCourses(data ?? []);
    const { data: en } = await db.from('academy_enrollments').select('course_id').in('course_id', (data ?? []).map((c: any) => c.id));
    const counts: Record<string, number> = {};
    (en ?? []).forEach((e: any) => { counts[e.course_id] = (counts[e.course_id] ?? 0) + 1; });
    setStudents(counts);
  };
  useEffect(() => { load(); }, [user]);
  const loadLessons = async (c: any) => {
    setSelected(c); setView('content');
    const { data } = await db.from('academy_lessons').select('*').eq('course_id', c.id).order('position');
    setLessons(data ?? []);
  };

  const createCourse = async (submitForReview: boolean) => {
    if (!user) return;
    if (!form.title.trim() || !form.short_description.trim() || !form.description.trim() || !form.category.trim()) { toast.error('Title, short description, description and category are required.'); return; }
    try {
      setBusy('Saving course…');
      const thumbnail_url = thumb ? await uploadPublicCourseMedia(user.id, thumb) : null;
      const intro_video_url = intro ? await uploadPublicCourseMedia(user.id, intro) : null;
      const { error } = await db.from('academy_courses').insert({ ...form, price: Number(form.price) || 0, instructor_id: user.id, thumbnail_url, intro_video_url, status: submitForReview ? 'published' : 'draft' });
      if (error) throw new Error(error.message);
      toast.success(submitForReview ? 'Course submitted for Fivesom review.' : 'Course saved as draft.');
      setForm(emptyCourse); setThumb(null); setIntro(null); setView('all'); load();
    } catch (e: any) { toast.error(e.message); } finally { setBusy(''); }
  };

  const setStatus = async (c: any, status: string) => {
    const { error } = await db.from('academy_courses').update({ status }).eq('id', c.id);
    if (error) toast.error(error.message); else { toast.success(status === 'published' ? 'Course published' : 'Updated'); load(); }
  };

  const addLesson = async () => {
    if (!user || !selected || !lf.title.trim()) { toast.error('Lesson title is required.'); return; }
    try {
      setBusy('Uploading lesson…');
      const { data: l, error } = await db.from('academy_lessons').insert({ course_id: selected.id, module: lf.module || 'Module 1', title: lf.title, description: lf.description || null, duration_minutes: parseInt(lf.duration) || null, position: lessons.length, is_preview: lf.preview }).select().single();
      if (error) throw new Error(error.message);
      const video_path = lv ? await uploadAcademyFile('academy-lessons', user.id, lv, selected.id) : null;
      const attachment_path = la ? await uploadAcademyFile('academy-lessons', user.id, la, selected.id) : null;
      const { error: e2 } = await db.from('academy_lesson_content').insert({ lesson_id: l.id, video_path, attachment_path, text_body: lf.text || null });
      if (e2) throw new Error(e2.message);
      toast.success('Lesson added');
      setLf({ ...lf, title: '', description: '', duration: '', text: '', preview: false }); setLv(null); setLa(null); loadLessons(selected);
    } catch (e: any) { toast.error(e.message); } finally { setBusy(''); }
  };
  const move = async (i: number, d: number) => {
    const a = lessons[i], b = lessons[i + d]; if (!b) return;
    await db.from('academy_lessons').update({ position: i + d }).eq('id', a.id);
    await db.from('academy_lessons').update({ position: i }).eq('id', b.id);
    loadLessons(selected);
  };
  const removeLesson = async (id: string) => { await db.from('academy_lessons').delete().eq('id', id); loadLessons(selected); };

  const shell = (c: React.ReactNode) => (<div className="min-h-screen bg-background"><SEO title="Instructor Studio — Fivesom Academy" description="Manage your Fivesom Academy courses." canonical="/academy/studio" /><Navbar /><main className="w-full px-3 pb-8 pt-20 sm:px-5 lg:pl-[264px] lg:pr-6">{c}</main></div>);
  if (plan === undefined) return shell(<Loader2 className="h-6 w-6 animate-spin mx-auto" />);
  if (!plan) return shell(<Card><CardContent className="p-8 text-center space-y-3"><p>Instructor Studio opens after your instructor application is approved.</p><Button asChild><Link to="/academy/become-instructor">Become an Instructor</Link></Button></CardContent></Card>);

  const limit = courseLimit(plan);
  const used = courses.filter((c) => c.status !== 'rejected').length;
  const p = ACADEMY_PLANS[plan as keyof typeof ACADEMY_PLANS];
  const totalStudents = Object.values(students).reduce((a, b) => a + b, 0);
  const upcomingLives = lives.filter((s) => s.status !== 'cancelled' && new Date(s.starts_at).getTime() >= Date.now()).slice(0, 3);
  const priceOf = (id: string) => Number(courses.find((c) => c.id === id)?.price) || 0;
  const revenue = Object.entries(students).reduce((a, [id, n]) => a + priceOf(id) * n, 0);
  const paidStudents = Object.entries(students).reduce((a, [id, n]) => a + (priceOf(id) > 0 ? n : 0), 0);
  const by = (s: string[]) => courses.filter((c) => s.includes(c.status));
  const txt = (k: string, label: string, area = false) => (<div className={`space-y-1.5 ${area ? 'sm:col-span-2' : ''}`}><Label>{label}</Label>{area ? <Textarea rows={3} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} /> : <Input value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />}</div>);

  const nav: { key: string; title: string; icon: any; children?: { key: string; title: string; count?: number }[] }[] = [
    { key: 'overview', title: 'Overview', icon: LayoutGrid },
    { key: 'profile', title: 'My Profile', icon: Users },
    { key: 'courses', title: 'Courses', icon: GraduationCap, children: [
      { key: 'all', title: 'My Courses', count: courses.length }, { key: 'create', title: 'Add New Course' },
      { key: 'draft', title: 'Drafts', count: by(['draft', 'changes_requested', 'unpublished']).length },
      { key: 'pending', title: 'Pending Review', count: by(['pending_review']).length },
      { key: 'published', title: 'Published', count: by(['published']).length },
      { key: 'rejected', title: 'Rejected', count: by(['rejected']).length } ] },
    { key: 'content', title: 'Course Content', icon: Layers },
    { key: 'exams', title: 'Exams & Quizzes', icon: ClipboardList },
    { key: 'live', title: 'Live Management Center', icon: Video },
    { key: 'community', title: 'Course Chat', icon: MessagesSquare },
    { key: 'students', title: 'Students', icon: Users },
    { key: 'wallet', title: 'Wallet & withdrawals', icon: Wallet },
    { key: 'plan', title: 'Subscription & Plan', icon: Crown },
  ];
  const titles: Record<string, string> = { overview: 'Overview', profile: 'My Profile', all: 'My Courses', create: 'Add New Course', draft: 'Draft Courses', pending: 'Pending Review', published: 'Published Courses', rejected: 'Rejected Courses', content: 'Course Content', exams: 'Exams & Quizzes', students: 'Students', live: 'Live Management Center', community: 'Course Chat', wallet: 'Wallet & withdrawals', plan: 'Subscription & Plan' };

  const sidebar = (<aside className="shrink-0 self-start rounded-3xl border border-border bg-card p-3 lg:fixed lg:bottom-0 lg:left-0 lg:top-16 lg:z-10 lg:w-60 lg:overflow-y-auto lg:rounded-none lg:border-y-0 lg:border-l-0 lg:p-4 lg:pt-8">
    <p className="px-3 pt-2 pb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Instructor Studio</p>
    <nav className="space-y-1">{nav.map((n) => {
      const active = view === n.key || n.children?.some((c) => c.key === view);
      return (<div key={n.key}>
        <Button variant="ghost" type="button" onClick={() => n.children ? setOpen({ ...open, [n.key]: !open[n.key] }) : setView(n.key)} className={`flex h-auto w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${active && !n.children ? 'bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground' : 'text-foreground hover:bg-muted'}`}>
          <n.icon className="h-4 w-4" /><span className="flex-1 text-left">{n.title}</span>
          {n.children && <ChevronDown className={`h-4 w-4 transition-transform ${open[n.key] ? 'rotate-180 text-primary' : ''}`} />}
        </Button>
        {n.children && open[n.key] && (<div className="ml-5 mt-1 space-y-1 border-l-2 border-primary/30 pl-3 animate-fade-in">{n.children.map((c) => (
          <Button variant="ghost" key={c.key} type="button" onClick={() => setView(c.key)} className={`flex h-auto w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors ${view === c.key ? 'bg-primary text-primary-foreground shadow-sm hover:bg-primary/90 hover:text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}>
            <span>{c.title}</span>{c.count !== undefined && <span className="text-xs opacity-80">{c.count}</span>}</Button>))}</div>)}
      </div>);
    })}</nav>
  </aside>);

  const stat = (label: string, value: React.ReactNode, Icon: any) => (<div className="flex min-h-28 items-center gap-4 rounded-2xl border border-border bg-card p-5 xl:p-6"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary"><Icon className="h-6 w-6" /></span><div className="min-w-0"><p className="text-sm text-muted-foreground">{label}</p><p className="mt-1 text-3xl font-bold">{value}</p></div></div>);

  const table = (list: any[]) => (<div className="overflow-hidden rounded-2xl border border-border bg-card">
    {list.length === 0 ? <p className="p-8 text-center text-sm text-muted-foreground">No courses here yet.</p> : (<div className="overflow-x-auto"><table className="w-full text-sm">
      <thead className="bg-muted/50 text-left text-muted-foreground"><tr><th className="p-4 w-10">#</th><th className="p-4">Title</th><th className="p-4">Category</th><th className="p-4">Students</th><th className="p-4">Status</th><th className="p-4 text-right">Actions</th></tr></thead>
      <tbody>{list.map((c, i) => (<tr key={c.id} className="border-t border-border hover:bg-muted/30">
        <td className="p-4 text-muted-foreground">{i + 1}</td>
        <td className="p-4"><p className="font-semibold">{c.title}</p>{c.review_reason && <p className="text-xs text-muted-foreground">Fivesom note: {c.review_reason}</p>}</td>
        <td className="p-4"><Badge variant="secondary">{c.category}</Badge></td>
        <td className="p-4">{students[c.id] ?? 0}</td>
        <td className="p-4 capitalize">{c.status.replace('_', ' ')}</td>
        <td className="p-4"><div className="flex justify-end gap-2">
          <Button size="sm" variant="outline" onClick={() => loadLessons(c)}><Layers className="h-4 w-4" /> Lessons</Button>
          {['draft', 'changes_requested', 'unpublished'].includes(c.status) && <Button size="sm" onClick={() => setStatus(c, 'published')}>Publish</Button>}
          {c.status === 'published' && <Button size="sm" variant="ghost" asChild><Link to={`/academy/course/${c.id}`}><Eye className="h-4 w-4" /></Link></Button>}
        </div></td></tr>))}</tbody></table></div>)}
  </div>);

  const content = selected ? (<div className="rounded-2xl border border-border bg-card p-5 space-y-4">
      <h2 className="text-xl font-bold">{selected.title}</h2>
      <p className="text-sm text-muted-foreground">Organise your course into sections. Each section can hold many lessons.</p>
      {Array.from(new Set(lessons.map((l) => l.module))).map((m, si) => (
        <div key={m} className="rounded-xl border border-border">
          <div className="flex items-center gap-3 border-b border-border p-3"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground text-sm font-bold">{String(si + 1).padStart(2, '0')}</span><b className="flex-1">{m}</b><span className="text-xs text-muted-foreground">{lessons.filter((l) => l.module === m).length} lessons</span><Button size="sm" variant="ghost" onClick={() => setLf({ ...lf, module: m })}>+ Lesson</Button></div>
          <ul className="space-y-1 p-2">{lessons.map((l, i) => l.module !== m ? null : (<li key={l.id} className="flex items-center gap-2 rounded-lg p-2 text-sm hover:bg-muted/50">
            <span className="flex-1">{l.title}{l.is_preview && <Badge variant="secondary" className="ml-2">FREE</Badge>}</span>
            <Button size="sm" variant="ghost" onClick={() => move(i, -1)} aria-label="Move up">↑</Button>
            <Button size="sm" variant="ghost" onClick={() => move(i, 1)} aria-label="Move down">↓</Button>
            <Button size="sm" variant="ghost" onClick={() => removeLesson(l.id)} aria-label="Delete lesson"><Trash2 className="h-4 w-4" /></Button></li>))}</ul>
        </div>))}
      <div className="grid sm:grid-cols-2 gap-3">
        <div className="space-y-1.5"><Label>Section / chapter *</Label><Input list="academy-sections" placeholder="e.g. 01 AI Foundations" value={lf.module} onChange={(e) => setLf({ ...lf, module: e.target.value })} /><datalist id="academy-sections">{Array.from(new Set(lessons.map((l) => l.module))).map((m) => <option key={m} value={m} />)}</datalist></div>
        <div className="space-y-1.5"><Label>Lesson title *</Label><Input value={lf.title} onChange={(e) => setLf({ ...lf, title: e.target.value })} /></div>
        <div className="space-y-1.5 sm:col-span-2"><Label>Lesson description</Label><Input value={lf.description} onChange={(e) => setLf({ ...lf, description: e.target.value })} /></div>
        <div className="space-y-1.5"><Label>Duration (minutes)</Label><Input type="number" value={lf.duration} onChange={(e) => setLf({ ...lf, duration: e.target.value })} /></div>
        <div className="space-y-1.5"><Label>Video lesson</Label><Input type="file" accept="video/*" onChange={(e) => setLv(e.target.files?.[0] ?? null)} /></div>
        <div className="space-y-1.5"><Label>PDF / document</Label><Input type="file" onChange={(e) => setLa(e.target.files?.[0] ?? null)} /></div>
        <label className="flex items-center gap-2 text-sm"><Checkbox checked={lf.preview} onCheckedChange={(v) => setLf({ ...lf, preview: !!v })} /> Free preview lesson</label>
        <div className="space-y-1.5 sm:col-span-2"><Label>Text lesson</Label><Textarea rows={3} value={lf.text} onChange={(e) => setLf({ ...lf, text: e.target.value })} /></div>
      </div>
      <Button disabled={!!busy} onClick={addLesson}>{busy || 'Add lesson'}</Button>
    </div>) : (<div className="rounded-2xl border border-border bg-card p-8 text-center space-y-3"><BookOpen className="mx-auto h-8 w-8 text-primary" /><p className="text-muted-foreground">Choose a course to add sections and lessons.</p>
      <div className="flex flex-wrap justify-center gap-2">{courses.map((c) => <Button key={c.id} size="sm" variant="outline" onClick={() => loadLessons(c)}>{c.title}</Button>)}</div></div>);

  const create = used < limit ? (<div className="rounded-2xl border border-border bg-card p-5 space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        {txt('title', 'Course title *')}{txt('category', 'Category *')}
        {txt('short_description', 'Short description *', true)}{txt('description', 'Full course description *', true)}
        {txt('language', 'Teaching language')}
        <div className="space-y-1.5"><Label>Difficulty level</Label><select className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>{['Beginner', 'Intermediate', 'Advanced'].map((l) => <option key={l}>{l}</option>)}</select></div>
        <div className="space-y-1.5"><Label>Course price (USD, 0 = free)</Label><Input type="number" min={0} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></div>
        {txt('duration', 'Estimated duration')}
        {txt('objectives', 'What students will learn', true)}{txt('requirements', 'Requirements', true)}
        <div className="space-y-1.5"><Label>Thumbnail</Label><Input type="file" accept="image/*" onChange={(e) => setThumb(e.target.files?.[0] ?? null)} /></div>
        <div className="space-y-1.5"><Label>Intro video</Label><Input type="file" accept="video/*" onChange={(e) => setIntro(e.target.files?.[0] ?? null)} /></div>
      </div>
      <div className="flex flex-wrap gap-3"><Button variant="outline" disabled={!!busy} onClick={() => createCourse(false)}>Save draft</Button><Button disabled={!!busy} onClick={() => createCourse(true)}>{busy || 'Submit for approval'}</Button></div>
    </div>) : <p className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">You have used all {limit} course slot(s) on your {p.name} plan.</p>;

  const body: Record<string, React.ReactNode> = {
    overview: (<div className="space-y-5"><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {stat('Active courses', by(['published']).length, GraduationCap)}{stat('Pending review', by(['pending_review']).length, Loader2)}{stat('Drafts', by(['draft', 'changes_requested', 'unpublished']).length, FilePlus2)}{stat('Students', totalStudents, Users)}</div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{stat('Total revenue', `$${revenue.toFixed(2)}`, Crown)}{stat('Paid enrollments', paidStudents, Users)}{stat('Free enrollments', totalStudents - paidStudents, Users)}{stat('Avg. per student', `$${(paidStudents ? revenue / paidStudents : 0).toFixed(2)}`, Crown)}</div>
      <p className="text-sm text-muted-foreground">Revenue figures above are estimates using current course prices, not confirmed payments or withdrawable earnings.</p>
      <div className="grid items-stretch gap-5">
        <div className="min-w-0 space-y-3"><div className="flex items-center justify-between gap-3"><h2 className="text-lg font-bold">Course List</h2><Button size="sm" onClick={() => setView('create')}><FilePlus2 className="h-4 w-4" /> New course</Button></div>{table(courses)}</div>
        <div className="grid items-stretch gap-4 md:grid-cols-2 2xl:grid-cols-3">
          <div className="rounded-2xl border border-border bg-card p-6"><h2 className="text-lg font-bold">Quick actions</h2><div className="mt-4 grid gap-3">
            <Button variant="outline" className="w-full justify-start" onClick={() => setView('create')}><FilePlus2 className="h-4 w-4" /> Create a course</Button>
            <Button variant="outline" className="w-full justify-start" onClick={() => setView('live')}><Video className="h-4 w-4" /> Schedule a live class</Button>
            <Button variant="outline" className="w-full justify-start" onClick={() => setView('community')}><MessagesSquare className="h-4 w-4" /> Open course chat</Button>
            <Button variant="outline" className="w-full justify-start" onClick={() => setView('wallet')}><Wallet className="h-4 w-4" /> Wallet & withdrawals</Button>
          </div></div>
          <div className="rounded-2xl border border-border bg-card p-6"><div className="flex items-center justify-between gap-3"><h2 className="text-lg font-bold">Plan usage</h2><Badge variant="secondary">{p.name}</Badge></div><p className="mt-5 text-base text-muted-foreground">{used} of {limit} course slots used</p><div className="mt-3 h-3 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${Math.min(100, (used / limit) * 100)}%` }} /></div><p className="mt-5 text-sm text-muted-foreground">{p.liveDays} live session(s) allowed per week</p></div>
          <div className="rounded-2xl border border-border bg-card p-6 md:col-span-2 2xl:col-span-1"><div className="flex items-center justify-between gap-3"><h2 className="text-lg font-bold">Upcoming live classes</h2><Button size="sm" variant="ghost" onClick={() => setView('live')}>View all</Button></div>
            {upcomingLives.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">No upcoming live classes.</p> : <ul className="mt-3 space-y-3">{upcomingLives.map((s) => <li key={s.id} className="border-l-2 border-primary/40 pl-3"><p className="text-sm font-semibold">{s.title}</p><p className="mt-0.5 text-xs text-muted-foreground">{courses.find((c) => c.id === s.course_id)?.title ?? 'Course'}</p><p className="mt-1 text-xs text-muted-foreground">{new Date(s.starts_at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</p></li>)}</ul>}
          </div>
        </div>
      </div>
    </div>),
    all: table(courses), draft: table(by(['draft', 'changes_requested', 'unpublished'])), pending: table(by(['pending_review'])), published: table(by(['published'])), rejected: table(by(['rejected'])),
    profile: user ? <InstructorProfile userId={user.id} courses={courses} /> : null,
    wallet: (<div className="space-y-6">
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <div className="space-y-4">
          <div className="fs-bank-card" aria-label="Fivesom instructor wallet card">
            <span className="fs-bank-card__shine" aria-hidden="true" />
            <div className="relative flex justify-between"><p className="text-2xl font-extrabold">Fivesom</p><Wifi className="h-6 w-6 rotate-90" /></div>
            <div className="relative mt-8"><p className="text-sm opacity-85">Available Academy Balance</p><p className="mt-2 text-4xl font-bold">Not available</p></div>
            <p className="relative mt-8 text-xl font-semibold">{user?.user_metadata?.full_name || user?.user_metadata?.name || 'Fivesom Instructor'}</p>
            <p className="relative mt-2 text-sm opacity-85">Instructor · {p.name} plan</p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5"><p className="font-semibold">Confirmed Academy earnings</p><p className="mt-2 text-sm text-muted-foreground">No verified course-payment records are connected yet. Course-price estimates and freelancer earnings are not an Academy withdrawal balance.</p></div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
          <h2 className="flex items-center gap-3 text-2xl font-bold"><ArrowUpRight className="text-primary" />Withdraw Funds</h2>
          <dl className="mt-6 space-y-5 text-base">
            <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Minimum withdrawal</dt><dd className="font-bold">$20.00</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Fivesom fee</dt><dd className="font-bold">15%</dd></div>
            <div className="flex justify-between gap-3 border-t border-border pt-5"><dt>Final withdraw amount</dt><dd className="font-bold text-primary">85% of withdrawal</dd></div>
          </dl>
          <p className="mt-5 rounded-xl bg-primary/10 p-4 text-sm text-muted-foreground">Example: withdraw $20.00 · Fivesom fee $3.00 · You receive $17.00. This is an example, not your balance.</p>
          <Button disabled className="mt-6 h-12 w-full text-base">Withdraw</Button>
          <p className="mt-3 text-sm text-muted-foreground">Withdrawals unlock once verified Academy payments and the instructor payout workflow are connected.</p>
        </div>
      </div>
      <div className="rounded-2xl border border-border bg-card p-6"><h2 className="text-xl font-bold">Transaction History</h2><p className="mt-4 text-sm text-muted-foreground">Academy withdrawal history is not connected yet.</p></div>
    </div>),
    create, content,
    exams: <ExamCenter courses={courses} plan={plan} />,
    live: user ? <LiveCenter userId={user.id} plan={plan} courses={courses} /> : null,
    community: (<div className="space-y-4">
      <div className="flex flex-wrap gap-2 rounded-2xl border border-border bg-card p-4">{courses.length === 0 ? <p className="text-sm text-muted-foreground">Create a course first.</p> : courses.map((c) => <Button key={c.id} size="sm" variant={cc === c.id ? 'default' : 'outline'} onClick={() => setCc(c.id)}>{c.title}</Button>)}</div>
      {cc && user ? <CourseChat courseId={cc} userId={user.id} instructorId={user.id} heading="Student & instructor chat" /> : courses.length > 0 ? <p className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">Choose a course to open its chat.</p> : null}
    </div>),
    students: (<div className="overflow-hidden rounded-2xl border border-border bg-card"><table className="w-full text-sm"><thead className="bg-muted/50 text-left text-muted-foreground"><tr><th className="p-4">Course</th><th className="p-4">Enrolled students</th></tr></thead><tbody>{courses.map((c) => <tr key={c.id} className="border-t border-border"><td className="p-4 font-medium">{c.title}</td><td className="p-4">{students[c.id] ?? 0}</td></tr>)}</tbody></table>{courses.length === 0 && <p className="p-8 text-center text-sm text-muted-foreground">No students yet.</p>}</div>),
    plan: (<div className="grid gap-4 sm:grid-cols-3">{stat('Current plan', p.name, Crown)}{stat('Courses used', `${used}/${limit}`, GraduationCap)}{stat('Live sessions / week', p.liveDays, Users)}</div>),
  };

  return shell(<div className="flex flex-col gap-5 lg:flex-row">
    {sidebar}
    <section className="min-w-0 flex-1 space-y-6">
      <div className="flex min-h-28 flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-6 py-6">
        <div><h1 className="text-3xl font-bold">{titles[view]}</h1><p className="mt-2 text-sm text-muted-foreground">{p.name} plan · {used}/{limit} courses · {totalStudents} students</p></div>
        <Button asChild variant="outline"><Link to="/academy">View Academy</Link></Button>
      </div>
      {body[view]}
    </section>
  </div>);
};
export default InstructorStudio;
