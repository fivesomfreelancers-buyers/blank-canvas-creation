import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, CheckCircle2, ChevronLeft, ChevronRight, Clock, History, Megaphone, Plus, Search, Users, Video, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { db } from '@/lib/academy';
import CalendarNotes from '@/components/academy/CalendarNotes';
import { validateLiveDetails } from '@/lib/liveSchedule';

export const MAX_LIVE_STUDENTS = 10;
export const weeklyLiveLimit = (plan?: string | null) => (plan === 'platinum' ? 3 : 1);
/** Monday 00:00 UTC of the week containing d — matches the database reset. */
export const utcWeekStart = (d: Date) => { const x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())); x.setUTCDate(x.getUTCDate() - ((x.getUTCDay() + 6) % 7)); return x; };

type Student = { student_id: string; full_name: string | null; email: string | null; profile_image_url: string | null };
const statusMeta: Record<string, { label: string; cls: string }> = {
  scheduled: { label: 'Upcoming', cls: 'bg-primary/10 text-primary' }, live: { label: 'Live now', cls: 'bg-destructive text-destructive-foreground' },
  ended: { label: 'Completed', cls: 'bg-muted text-muted-foreground' }, cancelled: { label: 'Cancelled', cls: 'bg-destructive/10 text-destructive line-through' },
};
const toLocalInput = (iso: string) => { const d = new Date(iso); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); };
const initials = (n?: string | null) => (n || 'S').split(' ').map((x) => x[0]).join('').slice(0, 2).toUpperCase();

function StudentPicker({ courseId, value, onChange }: { courseId: string; value: string[]; onChange: (v: string[]) => void }) {
  const [list, setList] = useState<Student[]>([]); const [q, setQ] = useState('');
  useEffect(() => { if (!courseId) { setList([]); return; } db.rpc('academy_course_students', { _course: courseId }).then(({ data, error }: any) => { if (error) toast.error(error.message); setList(data ?? []); }); }, [courseId]);
  const shown = list.filter((s) => `${s.full_name} ${s.email}`.toLowerCase().includes(q.toLowerCase()));
  const toggle = (id: string) => value.includes(id) ? onChange(value.filter((x) => x !== id)) : value.length >= MAX_LIVE_STUDENTS ? toast.error('Maximum 10 students per live session.') : onChange([...value, id]);
  if (!courseId) return <p className="text-sm text-muted-foreground">Choose a course to see its enrolled students.</p>;
  return <div className="space-y-3">
    <div className="flex flex-wrap items-center gap-2"><div className="relative min-w-[200px] flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" placeholder="Search students" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <Badge variant={value.length >= MAX_LIVE_STUDENTS ? 'destructive' : 'secondary'} className="tabular-nums">{value.length}/{MAX_LIVE_STUDENTS} selected</Badge></div>
    {list.length === 0 ? <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">No students are enrolled in this course yet.</p> :
      <div className="grid max-h-72 gap-2 overflow-y-auto sm:grid-cols-2">{shown.map((s) => { const on = value.includes(s.student_id); return (
        <label key={s.student_id} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition-colors ${on ? 'border-primary bg-primary/5' : 'border-border hover:bg-muted/50'}`}>
          <Checkbox checked={on} onCheckedChange={() => toggle(s.student_id)} />
          <Avatar className="h-9 w-9"><AvatarImage src={s.profile_image_url || undefined} className="object-cover" /><AvatarFallback className="text-xs">{initials(s.full_name)}</AvatarFallback></Avatar>
          <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{s.full_name || 'Student'}</span><span className="block truncate text-xs text-muted-foreground">{s.email || 'Enrolled'} · Enrolled</span></span>
        </label>); })}</div>}
  </div>;
}

export default function LiveCenter({ userId, plan, courses }: { userId: string; plan?: string | null; courses: any[] }) {
  const [sessions, setSessions] = useState<any[]>([]); const [invites, setInvites] = useState<Record<string, string[]>>({});
  const [tab, setTab] = useState('overview'); const [open, setOpen] = useState<any>(null);
  const [f, setF] = useState({ course_id: '', title: '', description: '', starts_at: '', duration: '60' }); const [picked, setPicked] = useState<string[]>([]); const [busy, setBusy] = useState(false);
  const [pendingSessionId, setPendingSessionId] = useState<string | null>(null);
  const limit = weeklyLiveLimit(plan);
  const load = async () => {
    const { data } = await db.from('academy_live_sessions').select('*').eq('instructor_id', userId).order('starts_at'); setSessions(data ?? []);
    const ids = (data ?? []).map((s: any) => s.id); if (!ids.length) return setInvites({});
    const { data: inv } = await db.from('academy_live_invites').select('session_id,student_id').in('session_id', ids);
    const m: Record<string, string[]> = {}; (inv ?? []).forEach((r: any) => (m[r.session_id] ||= []).push(r.student_id)); setInvites(m);
  };
  useEffect(() => { load(); }, [userId]);
  const ws = utcWeekStart(new Date()); const we = new Date(ws.getTime() + 7 * 864e5);
  const used = sessions.filter((s) => s.status !== 'cancelled' && new Date(s.starts_at) >= ws && new Date(s.starts_at) < we).length;
  const upcoming = sessions.filter((s) => ['scheduled', 'live'].includes(s.status)); const past = sessions.filter((s) => !['scheduled', 'live'].includes(s.status)).reverse();
  const courseTitle = (id: string) => courses.find((c) => c.id === id)?.title ?? 'Course';

  const schedule = async () => {
    if (busy) return;
    if (!f.course_id || !f.title.trim() || !f.starts_at) return toast.error('Course, title, date and time are required.');
    const validation = validateLiveDetails(f.starts_at, f.duration);
    if (validation) return toast.error(validation);
    if (picked.length === 0) return toast.error('Select at least one student to invite.');
    setBusy(true);
    try {
      let id = pendingSessionId;
      if (!id) {
        const { data, error } = await db.from('academy_live_sessions').insert({ course_id: f.course_id, instructor_id: userId, title: f.title.trim(), description: f.description || null, notes: f.description || null, starts_at: new Date(f.starts_at).toISOString(), duration_minutes: Number(f.duration) }).select('id').single();
        if (error) throw error;
        if (!data?.id) throw new Error('Could not confirm the scheduled class.');
        id = data.id;
        setPendingSessionId(id);
      }
      const { error } = await db.rpc('academy_set_live_invites', { _session: id, _students: picked });
      if (error) throw new Error(`Class saved, but invitations failed: ${error.message}. Retry to send invitations without creating another class.`);
      toast.success(`Live scheduled and ${picked.length} student(s) invited`);
      setPendingSessionId(null); setF({ course_id: '', title: '', description: '', starts_at: '', duration: '60' }); setPicked([]); setTab('sessions'); await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : (error as { message?: string })?.message || 'Could not schedule the class. Please retry.');
    } finally { setBusy(false); }
  };

  const Row = ({ s }: { s: any }) => <button type="button" onClick={() => setOpen(s)} className="flex w-full flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-md">
    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><Video className="h-5 w-5" /></span>
    <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{s.title}</span><span className="block text-xs text-muted-foreground">{courseTitle(s.course_id)} · {new Date(s.starts_at).toLocaleString()} · {s.duration_minutes} min</span></span>
    <span className="flex items-center gap-1 text-xs text-muted-foreground"><Users className="h-3.5 w-3.5" />{invites[s.id]?.length ?? 0}/{MAX_LIVE_STUDENTS}</span>
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusMeta[s.status]?.cls}`}>{statusMeta[s.status]?.label}</span>
  </button>;

  return <div className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4"><div><h2 className="font-semibold">Private live test</h2><p className="text-sm text-muted-foreground">No course or students required · Does not use your weekly sessions</p></div><Button asChild><Link to="/academy/classroom/practice"><Video className="h-4 w-4" />Test live now</Link></Button></div>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div className="rounded-2xl bg-gradient-to-br from-primary to-primary/70 p-5 text-primary-foreground shadow-lg shadow-primary/20"><p className="text-sm text-primary-foreground/85">This week</p><p className="mt-2 text-3xl font-bold tabular-nums">{used}/{limit}</p><p className="text-xs text-primary-foreground/80">Live sessions used · {plan === 'platinum' ? 'Platinum' : 'Golden'}</p></div>
      {[{ l: 'Remaining this week', v: Math.max(0, limit - used), i: Clock }, { l: 'Student places / session', v: MAX_LIVE_STUDENTS, i: Users }, { l: 'Upcoming sessions', v: upcoming.length, i: CalendarDays }].map((x) => <div key={x.l} className="rounded-2xl border border-border bg-card p-5"><div className="flex justify-between"><p className="text-sm text-muted-foreground">{x.l}</p><x.i className="h-4 w-4 text-primary" /></div><p className="mt-2 text-3xl font-bold tabular-nums">{x.v}</p></div>)}
    </div>
    <p className="text-xs text-muted-foreground">Your weekly allowance resets every Monday at 00:00 UTC ({ws.toLocaleString()} your time). Live sessions are never recorded.</p>

    <Tabs value={tab} onValueChange={setTab}>
      <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1 rounded-xl bg-muted p-1">
        {[['overview', 'Overview'], ['schedule', 'Schedule a Live'], ['calendar', 'Calendar'], ['sessions', 'Upcoming'], ['history', 'History & Attendance']].map(([k, t]) => <TabsTrigger key={k} value={k} className="rounded-lg">{t}</TabsTrigger>)}
      </TabsList>
      <TabsContent value="overview" className="space-y-4">
        <div className="flex items-center justify-between"><h3 className="font-bold">Next sessions</h3><Button size="sm" onClick={() => setTab('schedule')}><Plus className="h-4 w-4" />Schedule a Live</Button></div>
        {used >= limit && <p className="rounded-xl bg-primary/10 p-3 text-sm text-primary">You have used all live sessions for this week. You can still schedule sessions for next week.</p>}
        {upcoming.length ? upcoming.slice(0, 4).map((s) => <Row key={s.id} s={s} />) : <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">No upcoming live sessions.</p>}
        {past.length > 0 && <><h3 className="pt-2 font-bold">Recent</h3>{past.slice(0, 3).map((s) => <Row key={s.id} s={s} />)}</>}
      </TabsContent>
      <TabsContent value="schedule">
        {pendingSessionId && <p role="status" className="rounded-lg border border-border bg-muted p-3 text-sm">Class saved. Retry invitations below, or manage this class under Upcoming.</p>}
        <Accordion type="multiple" defaultValue={['details', 'students', 'review']} className="space-y-3">
          <AccordionItem value="details" className="rounded-2xl border bg-card px-5"><AccordionTrigger className="font-semibold">1. Session details</AccordionTrigger><AccordionContent><div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5"><Label>Course *</Label><select className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={f.course_id} onChange={(e) => { setF({ ...f, course_id: e.target.value }); setPicked([]); }}><option value="">Choose course</option>{courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select></div>
            <div className="space-y-1.5"><Label>Live title *</Label><Input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>Date & starting time *</Label><Input type="datetime-local" value={f.starts_at} onChange={(e) => setF({ ...f, starts_at: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>Expected duration (minutes)</Label><Input type="number" min={1} max={480} value={f.duration} onChange={(e) => setF({ ...f, duration: e.target.value })} /></div>
            <div className="space-y-1.5 sm:col-span-2"><Label>What will be taught</Label><Textarea rows={3} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></div>
          </div></AccordionContent></AccordionItem>
          <AccordionItem value="students" className="rounded-2xl border bg-card px-5"><AccordionTrigger className="font-semibold">2. Select students (up to 10)</AccordionTrigger><AccordionContent><StudentPicker courseId={f.course_id} value={picked} onChange={setPicked} /></AccordionContent></AccordionItem>
          <AccordionItem value="review" className="rounded-2xl border bg-card px-5"><AccordionTrigger className="font-semibold">3. Review & confirm</AccordionTrigger><AccordionContent className="space-y-3">
            <div className="grid gap-2 text-sm sm:grid-cols-2"><p><span className="text-muted-foreground">Course:</span> {f.course_id ? courseTitle(f.course_id) : '—'}</p><p><span className="text-muted-foreground">Title:</span> {f.title || '—'}</p><p><span className="text-muted-foreground">Starts:</span> {f.starts_at ? new Date(f.starts_at).toLocaleString() : '—'}</p><p><span className="text-muted-foreground">Invited:</span> {picked.length}/{MAX_LIVE_STUDENTS} students</p></div>
            <Button onClick={schedule} disabled={busy}>{busy ? 'Scheduling…' : pendingSessionId ? 'Retry invitations' : 'Confirm, schedule & send invitations'}</Button>
          </AccordionContent></AccordionItem>
        </Accordion>
      </TabsContent>
      <TabsContent value="calendar"><LiveCalendar userId={userId} sessions={sessions} invites={invites} onOpen={setOpen} courseTitle={courseTitle} /></TabsContent>
      <TabsContent value="sessions" className="space-y-3">{upcoming.length ? upcoming.map((s) => <Row key={s.id} s={s} />) : <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">No upcoming live sessions.</p>}</TabsContent>
      <TabsContent value="history" className="space-y-3">{past.length ? past.map((s) => <Row key={s.id} s={s} />) : <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">No previous sessions yet.</p>}</TabsContent>
    </Tabs>
    {open && <SessionDialog s={open} invited={invites[open.id] ?? []} courseTitle={courseTitle(open.course_id)} onClose={() => setOpen(null)} onChanged={() => { load(); }} />}
  </div>;
}

function LiveCalendar({ userId, sessions, invites, onOpen, courseTitle }: { userId: string; sessions: any[]; invites: Record<string, string[]>; onOpen: (s: any) => void; courseTitle: (id: string) => string }) {
  const [mode, setMode] = useState<'day' | 'week' | 'month'>('month'); const [cur, setCur] = useState(() => new Date());
  const [noteDate, setNoteDate] = useState<Date | undefined>(undefined);
  const days = useMemo(() => {
    const d0 = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate());
    if (mode === 'day') return [d0];
    if (mode === 'week') { const s = new Date(d0); s.setDate(s.getDate() - ((s.getDay() + 6) % 7)); return Array.from({ length: 7 }, (_, i) => new Date(s.getFullYear(), s.getMonth(), s.getDate() + i)); }
    const f = new Date(cur.getFullYear(), cur.getMonth(), 1); f.setDate(f.getDate() - ((f.getDay() + 6) % 7)); return Array.from({ length: 42 }, (_, i) => new Date(f.getFullYear(), f.getMonth(), f.getDate() + i));
  }, [cur, mode]);
  const move = (n: number) => { const d = new Date(cur); if (mode === 'day') d.setDate(d.getDate() + n); else if (mode === 'week') d.setDate(d.getDate() + 7 * n); else d.setMonth(d.getMonth() + n); setCur(d); };
  const on = (d: Date) => sessions.filter((s) => new Date(s.starts_at).toDateString() === d.toDateString());
  const today = new Date().toDateString();
  return <div className="rounded-2xl border bg-card p-4">
    <div className="mb-4 flex flex-wrap items-center gap-2"><Button size="icon" variant="outline" onClick={() => move(-1)} aria-label="Previous"><ChevronLeft className="h-4 w-4" /></Button><Button size="icon" variant="outline" onClick={() => move(1)} aria-label="Next"><ChevronRight className="h-4 w-4" /></Button><Button size="sm" variant="ghost" onClick={() => setCur(new Date())}>Today</Button>
      <p className="flex-1 font-semibold">{cur.toLocaleDateString(undefined, mode === 'day' ? { dateStyle: 'full' } : { month: 'long', year: 'numeric' })}</p>
      <div className="flex rounded-full bg-muted p-1">{(['day', 'week', 'month'] as const).map((m) => <Button key={m} size="sm" variant={mode === m ? 'default' : 'ghost'} className="h-7 rounded-full capitalize" onClick={() => setMode(m)}>{m}</Button>)}</div></div>
    <div className="mb-3 flex flex-wrap gap-3 text-xs text-muted-foreground">{['scheduled', 'live', 'ended', 'cancelled'].map((k) => <span key={k} className="flex items-center gap-1"><span className={`h-2.5 w-2.5 rounded-full ${statusMeta[k].cls}`} />{statusMeta[k].label}</span>)}</div>
    <div className={`grid gap-1 ${mode === 'day' ? 'grid-cols-1' : 'grid-cols-7'}`}>
      {mode !== 'day' && ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <p key={d} className="py-1 text-center text-xs font-semibold text-muted-foreground">{d}</p>)}
      {days.map((d) => <div key={d.toISOString()} className={`min-h-[72px] rounded-lg border p-1 ${mode === 'month' && d.getMonth() !== cur.getMonth() ? 'opacity-40' : ''} ${d.toDateString() === today ? 'border-primary' : 'border-border'} ${mode !== 'month' ? 'min-h-[160px]' : ''}`}>
        <Button variant="ghost" className="h-7 w-full min-w-0 justify-end rounded px-1 text-xs tabular-nums text-muted-foreground" onClick={() => setNoteDate(d)} aria-label={`Notes for ${d.toDateString()}`}>{d.getDate()}</Button>
        {on(d).map((s) => <Button variant="ghost" key={s.id} type="button" onClick={() => onOpen(s)} className={`mt-1 block h-auto w-full min-w-0 truncate rounded px-1 py-0.5 text-left text-[10px] font-medium sm:text-xs ${statusMeta[s.status]?.cls}`} title={`${s.title} · ${courseTitle(s.course_id)}`}>
          {new Date(s.starts_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} {s.title}{mode !== 'month' && ` · ${invites[s.id]?.length ?? 0} invited`}</Button>)}
      </div>)}
    </div>
    <div className="mt-5 space-y-3 border-t border-border pt-5">{noteDate && <Button size="sm" variant="ghost" onClick={() => setNoteDate(undefined)}>Show all notes</Button>}<CalendarNotes userId={userId} date={noteDate} /></div>
  </div>;
}

function SessionDialog({ s, invited, courseTitle, onClose, onChanged }: { s: any; invited: string[]; courseTitle: string; onClose: () => void; onChanged: () => void }) {
  const [picked, setPicked] = useState<string[]>(invited); const [when, setWhen] = useState(toLocalInput(s.starts_at)); const [dur, setDur] = useState(String(s.duration_minutes));
  const [ann, setAnn] = useState<any[]>([]); const [msg, setMsg] = useState(''); const [att, setAtt] = useState<any[]>([]);
  const editable = s.status === 'scheduled';
  const loadAnn = async () => { const { data } = await db.from('academy_live_announcements').select('*').eq('session_id', s.id).order('created_at', { ascending: false }); setAnn(data ?? []); };
  useEffect(() => { loadAnn(); db.from('academy_live_attendance').select('user_id,joined_at,left_at,removed').eq('session_id', s.id).then(({ data }: any) => setAtt(data ?? [])); }, [s.id]);
  const saveInv = async () => { const { error } = await db.rpc('academy_set_live_invites', { _session: s.id, _students: picked }); if (error) toast.error(error.message); else { toast.success('Invitations updated'); onChanged(); } };
  const resched = async () => { const { error } = await db.from('academy_live_sessions').update({ starts_at: new Date(when).toISOString(), duration_minutes: parseInt(dur) || 60 }).eq('id', s.id); if (error) toast.error(error.message); else { toast.success('Rescheduled — invited students notified'); onChanged(); onClose(); } };
  const cancel = async () => { if (!confirm('Cancel this live session? Invited students will be notified.')) return; const { error } = await db.from('academy_live_sessions').update({ status: 'cancelled' }).eq('id', s.id); if (error) toast.error(error.message); else { toast.success('Session cancelled'); onChanged(); onClose(); } };
  const post = async () => { const { error } = await db.rpc('academy_post_live_announcement', { _session: s.id, _body: msg }); if (error) toast.error(error.message); else { setMsg(''); toast.success('Sent to invited students'); loadAnn(); } };
  return <Dialog open onOpenChange={(o) => !o && onClose()}><DialogContent className="max-h-[90dvh] max-w-3xl overflow-y-auto">
    <DialogHeader><DialogTitle className="flex flex-wrap items-center gap-2">{s.title}<span className={`rounded-full px-2.5 py-0.5 text-xs ${statusMeta[s.status]?.cls}`}>{statusMeta[s.status]?.label}</span></DialogTitle></DialogHeader>
    <div className="grid gap-2 text-sm sm:grid-cols-2"><p><span className="text-muted-foreground">Course:</span> {courseTitle}</p><p><span className="text-muted-foreground">Starts:</span> {new Date(s.starts_at).toLocaleString()} · {s.duration_minutes} min</p><p><span className="text-muted-foreground">Invited:</span> {invited.length}/{MAX_LIVE_STUDENTS}</p><p><span className="text-muted-foreground">Joined:</span> {att.filter((a) => a.joined_at).length}</p>{(s.description || s.notes) && <p className="sm:col-span-2 whitespace-pre-wrap text-muted-foreground">{s.description || s.notes}</p>}</div>
    {['scheduled', 'live'].includes(s.status) && <Button asChild className="w-fit"><Link to={`/academy/classroom/${s.id}`}><Video className="h-4 w-4" />{s.status === 'live' ? 'Open classroom' : 'Start live class'}</Link></Button>}
    <Accordion type="multiple" defaultValue={['inv']} className="space-y-2">
      <AccordionItem value="inv" className="rounded-xl border px-4"><AccordionTrigger><span className="flex items-center gap-2"><Users className="h-4 w-4" />Invited students</span></AccordionTrigger><AccordionContent className="space-y-3"><StudentPicker courseId={s.course_id} value={picked} onChange={editable || s.status === 'live' ? setPicked : () => {}} />{['scheduled', 'live'].includes(s.status) && <Button size="sm" onClick={saveInv}>Save invitations</Button>}</AccordionContent></AccordionItem>
      {editable && <AccordionItem value="time" className="rounded-xl border px-4"><AccordionTrigger><span className="flex items-center gap-2"><CalendarDays className="h-4 w-4" />Reschedule or cancel</span></AccordionTrigger><AccordionContent className="space-y-3"><div className="grid gap-3 sm:grid-cols-2"><Input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} /><Input type="number" value={dur} onChange={(e) => setDur(e.target.value)} /></div><div className="flex flex-wrap gap-2"><Button size="sm" onClick={resched}>Save new time</Button><Button size="sm" variant="destructive" onClick={cancel}><XCircle className="h-4 w-4" />Cancel session</Button></div></AccordionContent></AccordionItem>}
      <AccordionItem value="ann" className="rounded-xl border px-4"><AccordionTrigger><span className="flex items-center gap-2"><Megaphone className="h-4 w-4" />Announcements & materials</span></AccordionTrigger><AccordionContent className="space-y-3">
        {s.status !== 'cancelled' && <div className="flex gap-2"><Textarea rows={2} placeholder="Preparation instructions, links to materials, or a message…" value={msg} onChange={(e) => setMsg(e.target.value)} /><Button onClick={post} disabled={!msg.trim()}>Send</Button></div>}
        {ann.length ? ann.map((a) => <div key={a.id} className="rounded-lg bg-muted/60 p-3 text-sm"><p className="text-xs text-muted-foreground">{new Date(a.created_at).toLocaleString()}</p><p className="whitespace-pre-wrap">{a.body}</p></div>) : <p className="text-sm text-muted-foreground">No announcements yet.</p>}
      </AccordionContent></AccordionItem>
      <AccordionItem value="att" className="rounded-xl border px-4"><AccordionTrigger><span className="flex items-center gap-2"><History className="h-4 w-4" />Attendance</span></AccordionTrigger><AccordionContent>
        {att.length ? <ul className="space-y-1 text-sm">{att.map((a) => <li key={a.user_id} className="flex items-center gap-2">{a.removed ? <XCircle className="h-4 w-4 text-destructive" /> : <CheckCircle2 className="h-4 w-4 text-primary" />}<span className="truncate">{a.user_id.slice(0, 8)}</span><span className="text-xs text-muted-foreground">joined {a.joined_at ? new Date(a.joined_at).toLocaleTimeString() : '—'}</span></li>)}</ul> : <p className="text-sm text-muted-foreground">No attendance recorded yet.</p>}
      </AccordionContent></AccordionItem>
    </Accordion>
  </DialogContent></Dialog>;
}
