import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2, Save, Play, Pencil, CheckCircle2, ClipboardList } from 'lucide-react';
import { toast } from 'sonner';
import { db } from '@/lib/academy';
import { examQuestionLimit, newQuestion, validateExam, type ExamQuestion } from '@/lib/academyExams';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';

export default function ExamCenter({ courses, plan }: { courses: { id: string; title: string }[]; plan: string }) {
  const [course, setCourse] = useState(courses[0]?.id ?? '');
  const [exams, setExams] = useState<any[]>([]); const [games, setGames] = useState<any[]>([]);
  const [editing, setEditing] = useState(false); const [id, setId] = useState<string | null>(null);
  const [title, setTitle] = useState(''); const [questions, setQuestions] = useState<ExamQuestion[]>([newQuestion()]);
  const [busy, setBusy] = useState(false); const [active, setActive] = useState(0);
  const limit = examQuestionLimit(plan); const q = questions[active];
  const load = async () => {
    if (!course) return;
    const [{ data, error }, { data: sessions }] = await Promise.all([db.from('academy_exams').select('*').eq('course_id', course).order('created_at', { ascending: false }), db.rpc('academy_exam_course_games', { _course: course })]);
    if (error) toast.error(error.message); setExams(data ?? []); setGames(sessions ?? []);
  };
  useEffect(() => { load(); }, [course]);
  const update = (patch: Partial<ExamQuestion>) => setQuestions(questions.map((x, i) => i === active ? { ...x, ...patch } : x));
  const save = async () => {
    const valid = validateExam(title, questions, plan);
    if (!valid.success) { toast.error(valid.error.issues[0]?.message ?? 'Complete all questions.'); return; }
    setBusy(true);
    const { data, error } = await db.rpc('academy_exam_save', { _course: course, _title: valid.data.title, _questions: valid.data.questions, _id: id });
    if (error) toast.error(error.message);
    else { const { data: persisted, error: readError } = await db.from('academy_exams').select('id').eq('id', data).maybeSingle(); if (readError || !persisted) toast.error('Unable to confirm the saved exam.'); else { setId(data); toast.success('Exam saved'); setEditing(false); await load(); } }
    setBusy(false);
  };
  const start = async (examId: string) => { setBusy(true); const { data, error } = await db.rpc('academy_exam_start', { _exam: examId }); if (error) toast.error(error.message); else window.location.assign(`/academy/exam/${data}`); setBusy(false); };
  return <div className="space-y-5">
    <div className="flex flex-wrap items-end justify-between gap-3"><div className="min-w-0 flex-1 space-y-1.5"><Label htmlFor="exam-course">Course</Label><select id="exam-course" className="h-11 w-full max-w-lg rounded-md border border-input bg-background px-3 text-sm" value={course} onChange={(e) => { if (editing && !confirm('Leave unsaved changes?')) return; setCourse(e.target.value); setEditing(false); }}><option value="">Choose course</option>{courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select></div><Badge variant="secondary">{plan === 'platinum' ? 'Platinum' : 'Golden'} · {limit} questions / exam</Badge><Button disabled={!course} onClick={() => { setId(null); setTitle(''); setQuestions([newQuestion()]); setActive(0); setEditing(true); }}><Plus className="h-4 w-4" />New exam</Button></div>
    {!courses.length && <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-primary/40 bg-primary/5 p-4 text-sm"><p>Exams belong to a course. Create a private draft practice course to test Exams & Quizzes now.</p><Button disabled={busy} onClick={async () => { setBusy(true); const { data: u } = await db.auth.getUser(); const { error } = await db.from('academy_courses').insert({ instructor_id: u.user?.id, title: 'Practice exam course', short_description: 'Private practice course for testing exams', description: 'Private draft course used to test Exams & Quizzes.', category: 'Practice', status: 'draft' }); setBusy(false); if (error) toast.error(error.message); else { toast.success('Practice course created'); window.location.reload(); } }}><Plus className="h-4 w-4" />Create practice course</Button></div>}
    {editing && q ? <div className="space-y-5 border-t border-border pt-5">
      <div className="space-y-1.5"><Label htmlFor="exam-title">Exam title</Label><Input id="exam-title" maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} /></div>
      <div className="grid gap-5 xl:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="space-y-3"><p className="text-sm font-semibold">Questions · {questions.length}/{limit}</p><div className="flex max-h-96 flex-wrap gap-2 overflow-y-auto xl:flex-col">{questions.map((x, i) => <Button key={i} variant={active === i ? 'default' : 'outline'} className="justify-start truncate" onClick={() => setActive(i)}>{i + 1}. {x.prompt || 'New question'}</Button>)}</div><Button variant="outline" disabled={questions.length >= limit} onClick={() => { setQuestions([...questions, newQuestion()]); setActive(questions.length); }}><Plus className="h-4 w-4" />Add question</Button></aside>
        <div className="min-w-0 space-y-4 rounded-lg border border-border bg-card p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-bold">Question {active + 1}</h2><Button variant="ghost" size="icon" aria-label="Delete question" disabled={questions.length === 1} onClick={() => { setQuestions(questions.filter((_, i) => i !== active)); setActive(Math.max(0, active - 1)); }}><Trash2 className="h-4 w-4" /></Button></div>
          <div className="grid gap-3 sm:grid-cols-2"><div className="space-y-1.5"><Label htmlFor="question-type">Question type</Label><select id="question-type" className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={q.type} onChange={(e) => update({ type: e.target.value as ExamQuestion['type'], options: e.target.value === 'boolean' ? ['True', 'False'] : ['', '', '', ''], correct: 0 })}><option value="choice">Multiple choice · A, B, C, D</option><option value="boolean">True / False</option></select></div><div className="space-y-1.5"><Label htmlFor="question-time">Time (seconds)</Label><Input id="question-time" type="number" min={10} max={120} value={q.seconds} onChange={(e) => update({ seconds: Number(e.target.value) })} /></div></div>
          <div className="space-y-1.5"><Label htmlFor="question-text">Question</Label><Textarea id="question-text" rows={3} maxLength={2000} value={q.prompt} onChange={(e) => update({ prompt: e.target.value })} /></div>
          <div className="grid gap-3 sm:grid-cols-2">{q.options.map((option, i) => <div key={i} className={`space-y-2 rounded-lg border p-3 ${q.correct === i ? 'border-primary bg-primary/5' : 'border-border'}`}><div className="flex items-center justify-between"><Label htmlFor={`answer-${i}`}>Answer {String.fromCharCode(65 + i)}</Label><Button size="sm" variant={q.correct === i ? 'default' : 'outline'} onClick={() => update({ correct: i })}><CheckCircle2 className="h-4 w-4" />{q.correct === i ? 'Correct' : 'Mark correct'}</Button></div><Input id={`answer-${i}`} maxLength={500} readOnly={q.type === 'boolean'} value={option} onChange={(e) => update({ options: q.options.map((o, n) => n === i ? e.target.value : o) })} /></div>)}</div>
        </div>
      </div><div className="flex flex-wrap justify-end gap-2"><Button variant="outline" onClick={() => { if (confirm('Leave unsaved changes?')) setEditing(false); }}>Cancel</Button><Button disabled={busy} onClick={save}><Save className="h-4 w-4" />{busy ? 'Saving…' : 'Save exam'}</Button></div>
    </div> : <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{exams.map((e) => <div key={e.id} className="space-y-4 rounded-lg border border-border bg-card p-5"><ClipboardList className="h-6 w-6 text-primary" /><h2 className="break-words font-bold">{e.title}</h2><p className="text-sm text-muted-foreground">{e.questions.length} questions · {new Date(e.updated_at).toLocaleDateString()}</p><div className="flex flex-wrap gap-2"><Button size="sm" disabled={busy} onClick={() => start(e.id)}><Play className="h-4 w-4" />Host exam</Button><Button size="sm" variant="outline" onClick={() => { setId(e.id); setTitle(e.title); setQuestions(e.questions); setActive(0); setEditing(true); }}><Pencil className="h-4 w-4" />Edit</Button><Button size="icon" variant="ghost" aria-label="Delete exam" onClick={async () => { if (!confirm('Delete this exam and its game results?')) return; const { error } = await db.from('academy_exams').delete().eq('id', e.id); if (error) toast.error(error.message); else load(); }}><Trash2 className="h-4 w-4" /></Button></div></div>)}{!exams.length && <p className="py-8 text-sm text-muted-foreground">No exams yet.</p>}</div>}
    {games.length > 0 && <section className="space-y-3 border-t border-border pt-5"><h2 className="font-bold">Exam sessions</h2>{games.map((g) => <div key={g.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-border py-3"><div><p className="font-medium">{g.title}</p><p className="text-xs text-muted-foreground">{new Date(g.created_at).toLocaleString()} · {g.phase}</p></div><Button asChild size="sm" variant="outline"><Link to={`/academy/exam/${g.id}`}>{g.phase === 'finished' ? 'Results' : 'Open session'}</Link></Button></div>)}</section>}
  </div>;
}

export function CourseExams({ courseId }: { courseId: string }) {
  const [games, setGames] = useState<any[]>([]);
  useEffect(() => { let alive = true; const load = () => db.rpc('academy_exam_course_games', { _course: courseId }).then(({ data }: any) => { if (alive) setGames(data ?? []); }); load(); const interval = setInterval(load, 15000); return () => { alive = false; clearInterval(interval); }; }, [courseId]);
  return <section className="space-y-3"><h2 className="text-xl font-bold">Course exams</h2>{games.length ? games.map((g) => <div key={g.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-border py-3"><div><p className="font-semibold">{g.title}</p><p className="text-xs capitalize text-muted-foreground">{g.phase === 'waiting' ? 'Waiting for students' : g.phase}</p></div><Button size="sm" asChild><Link to={`/academy/exam/${g.id}`}>{g.phase === 'finished' ? 'View results' : 'Join exam'}</Link></Button></div>) : <p className="text-sm text-muted-foreground">No exam sessions yet.</p>}</section>;
}