import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { BookOpen, Clock, DollarSign, GraduationCap, Search, Users } from 'lucide-react';
import { fetchAdminProfiles, displayName, type AdminProfile } from '@/lib/adminUsers';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { db, signedUrl } from '@/lib/academy';
import { readAllPages } from '@/lib/paginatedRead';
import AcademyFinance from '@/components/academy/AcademyFinance';
import { academyManagementStats, academyInstructorBreakdown } from '@/lib/adminAcademyStats';

const Box = ({ title, rows }: { title: string; rows: [string, React.ReactNode][] }) => (
  <Card><CardContent className="p-4"><p className="mb-2 font-semibold">{title}</p>
    <dl className="grid grid-cols-[auto,1fr] gap-x-4 gap-y-1.5">{rows.map(([k, v]) => (
      <React.Fragment key={k}><dt className="text-muted-foreground">{k}</dt><dd className="min-w-0 break-words font-medium">{v || '—'}</dd></React.Fragment>))}</dl>
  </CardContent></Card>);

const AdminAcademy = () => {
  const [apps, setApps] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [open, setOpen] = useState<any>(null);
  const [urls, setUrls] = useState<Record<string, string | null>>({});
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');

  const [enrolls, setEnrolls] = useState<any[]>([]);
  const [people, setPeople] = useState<Map<string, AdminProfile>>(new Map());
  const [peopleError, setPeopleError] = useState(false);
  const [q, setQ] = useState('');
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') || 'overview';
  const setParam = (k: string, v: string | null) => setParams((p) => { const n = new URLSearchParams(p); if (v) n.set(k, v); else n.delete(k); return n; }, { replace: true });
  const load = async () => {
    try {
      const [a, c, e] = await Promise.all([
        readAllPages<any>((f, t) => db.from('instructor_applications').select('*').order('created_at', { ascending: false }).order('id').range(f, t)),
        readAllPages<any>((f, t) => db.from('academy_courses').select('*').order('created_at', { ascending: false }).order('id').range(f, t)),
        readAllPages<any>((f, t) => db.from('academy_enrollments').select('id,course_id,student_id,created_at').order('id').range(f, t)),
      ]);
      setApps(a); setCourses(c); setEnrolls(e);
      // Names and emails come from the staff-only directory; the dashboard still works if it is unavailable.
      fetchAdminProfiles([...a.map((x) => x.user_id), ...c.map((x) => x.instructor_id), ...e.map((x) => x.student_id)]).then(setPeople).catch(() => setPeopleError(true));
    } catch (err: any) { toast.error(`Could not load Academy data: ${err.message}`); }
  };
  useEffect(() => { load(); }, []);

  const view = async (a: any) => {
    setOpen(a); setReason(a.review_reason ?? ''); setNotes(a.internal_notes ?? '');
    const certs = await Promise.all((a.certificate_paths ?? []).map((p: string) => signedUrl('academy-applications', p)));
    const u: Record<string, string | null> = { id: await signedUrl('academy-applications', a.id_document_path), selfie: await signedUrl('academy-applications', a.selfie_path), video: await signedUrl('academy-applications', a.intro_video_path) };
    const vids = await Promise.all((a.intro_video_paths ?? []).map((p: string) => signedUrl('academy-applications', p)));
    vids.forEach((v, i) => { u[`video${i}`] = v; });
    certs.forEach((c, i) => { u[`cert${i}`] = c; });
    setUrls(u);
  };
  const decide = async (decision: string) => {
    const { error } = await db.rpc('review_instructor_application', { _id: open.id, _decision: decision, _reason: reason || null, _notes: notes || null });
    if (error) { toast.error(error.message); return; }
    toast.success(`Application ${decision.replace('_', ' ')}`); setOpen(null); load();
  };
  const reviewCourse = async (id: string, decision: string) => {
    const r = decision === 'published' ? '' : (window.prompt('Reason for the instructor') ?? '');
    const { error } = await db.rpc('review_academy_course', { _id: id, _decision: decision, _reason: r });
    if (error) toast.error(error.message); else { toast.success('Course updated'); load(); }
  };
  const pending = apps.filter((a) => a.status === 'pending_review').length;
  const st = academyManagementStats(courses, enrolls, apps);
  const money = (n: number) => `$${n.toFixed(2)}`;
  const date = (d?: string) => (d ? new Date(d).toLocaleDateString() : '—');
  const courseById = useMemo(() => new Map(courses.map((c) => [c.id, c])), [courses]);
  const appByUser = useMemo(() => new Map(apps.map((a) => [a.user_id, a])), [apps]);
  const nameOf = (id: string) => appByUser.get(id)?.display_name || displayName(people.get(id), 'Fivesom member');
  const instructors = useMemo(() => academyInstructorBreakdown(courses, enrolls, apps.filter((a) => a.status === 'approved').map((a) => a.user_id)), [courses, enrolls, apps]);
  const listValue = instructors.reduce((s, r) => s + r.listValue, 0);
  const perCourse = useMemo(() => courses.map((c) => { const n = enrolls.filter((e) => e.course_id === c.id).length; return { ...c, n, value: n * Number(c.price) }; }).sort((x, y) => y.value - x.value || y.n - x.n), [courses, enrolls]);
  const allStudents = useMemo(() => {
    const m = new Map<string, { id: string; courseIds: string[]; joined: string }>();
    for (const e of enrolls) { const s = m.get(e.student_id); if (!s) m.set(e.student_id, { id: e.student_id, courseIds: [e.course_id], joined: e.created_at }); else { s.courseIds.push(e.course_id); if (e.created_at < s.joined) s.joined = e.created_at; } }
    return [...m.values()].sort((a, b) => b.joined.localeCompare(a.joined));
  }, [enrolls]);
  const needle = q.trim().toLowerCase();
  const matches = (id: string) => !needle || `${nameOf(id)} ${people.get(id)?.email ?? ''}`.toLowerCase().includes(needle);
  const shownInstructors = instructors.filter((r) => matches(r.instructorId));
  const selected = instructors.find((r) => r.instructorId === params.get('instructor')) ?? shownInstructors[0];
  const selApp = selected && appByUser.get(selected.instructorId);
  const selProfile = selected && people.get(selected.instructorId);
  const recent = [...enrolls].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 6);
  const pendingCourses = courses.filter((c) => c.status === 'pending_review');
  const planBadge = (plan?: string) => plan ? <Badge className={plan === 'platinum' ? 'bg-slate-300 text-slate-900' : 'bg-yellow-400 text-yellow-950'}>{plan}</Badge> : <Badge variant="secondary">No plan</Badge>;
  const Person = ({ id, sub }: { id: string; sub?: React.ReactNode }) => (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar className="h-9 w-9 shrink-0"><AvatarImage src={people.get(id)?.profile_image_url ?? undefined} className="object-cover" /><AvatarFallback className="bg-primary/10 text-xs font-bold text-primary">{nameOf(id).slice(0, 2).toUpperCase()}</AvatarFallback></Avatar>
      <div className="min-w-0"><p className="truncate text-sm font-medium">{nameOf(id)}</p><p className="truncate text-xs text-muted-foreground">{sub ?? people.get(id)?.email ?? '—'}</p></div>
    </div>);
  const Stat = ({ label, value, icon: Icon, hint }: { label: string; value: React.ReactNode; icon: React.ElementType; hint?: string }) => (
    <Card><CardContent className="flex items-center gap-3 p-4"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon className="h-5 w-5" /></span>
      <div className="min-w-0"><p className="text-xs leading-tight text-muted-foreground">{label}</p><p className="text-xl font-bold leading-tight">{value}</p>{hint && <p className="text-[11px] leading-tight text-muted-foreground">{hint}</p>}</div></CardContent></Card>);
  const Panel = ({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) => (
    <Card><CardContent className="p-4"><div className="mb-3 flex items-center justify-between gap-2"><p className="font-semibold">{title}</p>{action}</div>{children}</CardContent></Card>);
  const Empty = ({ children }: { children: React.ReactNode }) => <p className="py-4 text-center text-sm text-muted-foreground">{children}</p>;
  const estimateNote = <p className="text-xs text-muted-foreground">The figures in this section are estimates, separate from the confirmed-payment ledger above: students enrolled × each course's current price.</p>;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2"><div><h1 className="text-2xl font-bold">Fivesom Academy</h1><p className="text-sm text-muted-foreground">Instructors, students, courses and money in one place.</p></div>
        {peopleError && <Badge variant="destructive">Member names could not be loaded</Badge>}</div>
      <Tabs value={tab} onValueChange={(v) => setParam('tab', v === 'overview' ? null : v)}>
        <TabsList className="h-auto flex-wrap justify-start"><TabsTrigger value="overview">Dashboard</TabsTrigger><TabsTrigger value="instructors">Instructors</TabsTrigger><TabsTrigger value="students">Students</TabsTrigger><TabsTrigger value="money">Money</TabsTrigger><TabsTrigger value="apps">Applications {pending > 0 && <Badge className="ml-2">{pending}</Badge>}</TabsTrigger><TabsTrigger value="courses">Courses {pendingCourses.length > 0 && <Badge className="ml-2">{pendingCourses.length}</Badge>}</TabsTrigger></TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <Stat icon={GraduationCap} label="Instructors" value={st.approved} hint={`${st.golden} Golden · ${st.platinum} Platinum`} />
            <Stat icon={Users} label="Students" value={st.students} hint={`${st.enrollments} enrollments`} />
            <Stat icon={BookOpen} label="Courses" value={st.courses} hint={`${st.published} published`} />
            <Stat icon={DollarSign} label="Est. course value" value={money(listValue)} hint="Not confirmed" />
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <Panel title="Needs your attention">
              <div className="space-y-2 text-sm">
                <button onClick={() => setParam('tab', 'apps')} className="flex w-full items-center justify-between rounded-lg border p-3 text-left hover:bg-muted/50"><span className="flex items-center gap-2"><Clock className="h-4 w-4 text-amber-500" />Instructor applications waiting</span><Badge variant={pending ? 'default' : 'secondary'}>{pending}</Badge></button>
                <button onClick={() => setParam('tab', 'courses')} className="flex w-full items-center justify-between rounded-lg border p-3 text-left hover:bg-muted/50"><span className="flex items-center gap-2"><Clock className="h-4 w-4 text-amber-500" />Courses waiting for review</span><Badge variant={pendingCourses.length ? 'default' : 'secondary'}>{pendingCourses.length}</Badge></button>
              </div>
            </Panel>
            <Panel title="Top instructors" action={<Button size="sm" variant="ghost" onClick={() => setParam('tab', 'instructors')}>View all</Button>}>
              {instructors.length === 0 ? <Empty>No instructors yet.</Empty> : <div className="space-y-3">{instructors.slice(0, 5).map((r) => (
                <button key={r.instructorId} onClick={() => setParams((p) => { const n = new URLSearchParams(p); n.set('tab', 'instructors'); n.set('instructor', r.instructorId); return n; }, { replace: true })} className="flex w-full items-center justify-between gap-3 text-left">
                  <Person id={r.instructorId} sub={`${r.courseIds.length} courses · ${r.students.length} students`} /><span className="shrink-0 text-sm font-semibold">{money(r.listValue)}</span></button>))}</div>}
            </Panel>
            <Panel title="Latest enrollments" action={<Button size="sm" variant="ghost" onClick={() => setParam('tab', 'students')}>View all</Button>}>
              {recent.length === 0 ? <Empty>No students enrolled yet.</Empty> : <div className="space-y-3">{recent.map((e) => (
                <div key={e.id} className="flex items-center justify-between gap-3"><Person id={e.student_id} sub={courseById.get(e.course_id)?.title ?? 'Course removed'} /><span className="shrink-0 text-xs text-muted-foreground">{date(e.created_at)}</span></div>))}</div>}
            </Panel>
          </div>
        </TabsContent>

        <TabsContent value="instructors">
          <div className="grid gap-4 lg:grid-cols-[320px,1fr]">
            <Card className="self-start"><CardContent className="p-3">
              <div className="relative mb-2"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input aria-label="Search instructors" placeholder="Search instructors" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" /></div>
              {shownInstructors.length === 0 ? <Empty>No instructors found.</Empty> : <div className="max-h-[70vh] space-y-1 overflow-y-auto">{shownInstructors.map((r) => (
                <button key={r.instructorId} onClick={() => setParam('instructor', r.instructorId)} aria-pressed={selected?.instructorId === r.instructorId} className={`flex w-full items-center justify-between gap-2 rounded-lg p-2 text-left hover:bg-muted/60 ${selected?.instructorId === r.instructorId ? 'bg-primary/10 ring-1 ring-primary/40' : ''}`}>
                  <Person id={r.instructorId} sub={`${r.students.length} students · ${r.courseIds.length} courses`} />{planBadge(appByUser.get(r.instructorId)?.plan)}</button>))}</div>}
            </CardContent></Card>
            {!selected ? <Card><CardContent className="p-6"><Empty>Select an instructor to see their details.</Empty></CardContent></Card> : (
              <div className="min-w-0 space-y-4">
                <Card><CardContent className="flex flex-wrap items-center gap-4 p-4">
                  <div className="min-w-0 flex-1"><Person id={selected.instructorId} /></div>
                  {planBadge(selApp?.plan)}<Badge variant="secondary">{(selApp?.status ?? 'no application').replace('_', ' ')}</Badge>
                  {selApp && <Button size="sm" variant="outline" onClick={() => { setParam('tab', 'apps'); view(selApp); }}>Open application</Button>}
                </CardContent></Card>
                <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                  <Stat icon={Users} label="Students" value={selected.students.length} hint={`${selected.enrollments} enrollments`} />
                  <Stat icon={BookOpen} label="Courses" value={selected.courseIds.length} hint={`${selected.published} published`} />
                  <Stat icon={DollarSign} label="Est. earnings" value={money(selected.listValue)} hint="At current prices" />
                  <Stat icon={GraduationCap} label="Paid enrollments" value={selected.pricedEnrollments} hint={`${selected.enrollments - selected.pricedEnrollments} free`} />
                </div>
                <div className="grid gap-4 xl:grid-cols-2">
                  <Box title="Instructor details" rows={[['Email', selProfile?.email], ['Phone', selApp?.phone], ['Location', [selApp?.city, selApp?.country].filter(Boolean).join(', ')], ['Expertise', selApp?.expertise], ['Experience', selApp ? `${selApp.years_experience} years` : ''], ['Languages', selApp?.teaching_languages?.join(', ')], ['Approved', selApp?.reviewed_at ? date(selApp.reviewed_at) : '']]} />
                  <Panel title={`Courses (${selected.courseIds.length})`}>
                    {selected.courseIds.length === 0 ? <Empty>No courses created yet.</Empty> : <div className="divide-y text-sm">{selected.courseIds.map((id) => { const c = courseById.get(id); const n = enrolls.filter((e) => e.course_id === id).length; return (
                      <div key={id} className="flex items-center justify-between gap-3 py-2"><div className="min-w-0"><p className="truncate font-medium">{c.title}</p><p className="text-xs text-muted-foreground">{Number(c.price) === 0 ? 'Free' : money(Number(c.price))} · {n} students · {c.status.replace('_', ' ')}</p></div><span className="shrink-0 font-semibold">{money(n * Number(c.price))}</span></div>); })}</div>}
                  </Panel>
                </div>
                <Panel title={`Students of ${nameOf(selected.instructorId)} (${selected.students.length})`}>
                  {selected.students.length === 0 ? <Empty>No students have enrolled yet.</Empty> : <div className="grid gap-2 md:grid-cols-2">{selected.students.map((s) => (
                    <div key={s.studentId} className="rounded-lg border p-3"><Person id={s.studentId} /><p className="mt-2 text-xs text-muted-foreground">Joined {date(s.firstJoined)} · {s.courseIds.map((id) => courseById.get(id)?.title).filter(Boolean).join(', ')}</p></div>))}</div>}
                </Panel>
                {estimateNote}
              </div>)}
          </div>
        </TabsContent>

        <TabsContent value="students" className="space-y-3">
          <div className="relative max-w-sm"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input aria-label="Search students" placeholder="Search students" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" /></div>
          <Card><CardContent className="overflow-x-auto p-0">
            {allStudents.filter((s) => matches(s.id)).length === 0 ? <Empty>No students found.</Empty> :
            <table className="w-full min-w-[640px] text-sm"><thead><tr className="border-b text-left text-muted-foreground"><th className="p-3">Student</th><th className="p-3">Courses</th><th className="p-3">Instructors</th><th className="p-3">Joined</th></tr></thead>
              <tbody>{allStudents.filter((s) => matches(s.id)).map((s) => (<tr key={s.id} className="border-b align-top last:border-0">
                <td className="p-3"><Person id={s.id} /></td>
                <td className="p-3">{s.courseIds.map((id) => courseById.get(id)?.title).filter(Boolean).join(', ') || '—'}</td>
                <td className="p-3">{[...new Set(s.courseIds.map((id) => courseById.get(id)?.instructor_id).filter(Boolean))].map((id) => nameOf(id as string)).join(', ') || '—'}</td>
                <td className="p-3 whitespace-nowrap">{date(s.joined)}</td></tr>))}</tbody></table>}
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="money" className="space-y-4">
          <AcademyFinance nameOf={nameOf} enrollments={enrolls.map(e => ({ id: e.id, label: `${nameOf(e.student_id)} · ${courseById.get(e.course_id)?.title ?? 'Course'}` }))} />
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <Stat icon={DollarSign} label="Estimated course value" value={money(listValue)} hint="At current prices" />
            <Stat icon={Users} label="Paid-course enrollments" value={st.pricedEnrollments} />
            <Stat icon={Users} label="Free enrollments" value={st.freeEnrollments} />
            <Stat icon={DollarSign} label="Estimated values below" value="Not cash" hint="Confirmed payments appear above" />
          </div>
          {estimateNote}
          <div className="grid gap-4 xl:grid-cols-2">
            <Panel title="By instructor">
              {instructors.length === 0 ? <Empty>No instructors yet.</Empty> : <div className="divide-y">{[...instructors].sort((a, b) => b.listValue - a.listValue).map((r) => (
                <div key={r.instructorId} className="flex items-center justify-between gap-3 py-2"><Person id={r.instructorId} sub={`${r.pricedEnrollments} paid-course · ${r.enrollments - r.pricedEnrollments} free enrollments`} /><span className="shrink-0 font-semibold">{money(r.listValue)}</span></div>))}</div>}
            </Panel>
            <Panel title="By course">
              {perCourse.length === 0 ? <Empty>No courses yet.</Empty> : <div className="divide-y text-sm">{perCourse.map((c) => (
                <div key={c.id} className="flex items-center justify-between gap-3 py-2"><div className="min-w-0"><p className="truncate font-medium">{c.title}</p><p className="truncate text-xs text-muted-foreground">{nameOf(c.instructor_id)} · {Number(c.price) === 0 ? 'Free' : money(Number(c.price))} · {c.n} students</p></div><span className="shrink-0 font-semibold">{money(c.value)}</span></div>))}</div>}
            </Panel>
          </div>
        </TabsContent>
        <TabsContent value="apps" className="space-y-3">
          {open ? (<div className="space-y-3 text-sm">
            <Button size="sm" variant="ghost" onClick={() => setOpen(null)}>← Back to applications</Button>
            <Card><CardContent className="flex flex-wrap items-center gap-4 p-4">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-lg font-bold text-primary">{(open.display_name || open.legal_name || '?').slice(0, 2).toUpperCase()}</span>
              <div className="min-w-0 flex-1"><h2 className="truncate text-xl font-bold">{open.display_name || open.legal_name}</h2>
                <p className="text-xs text-muted-foreground">Legal name: {open.legal_name} · Submitted {new Date(open.created_at).toLocaleString()}{open.reviewed_at ? ` · Reviewed ${new Date(open.reviewed_at).toLocaleString()}` : ''}</p></div>
              <Badge className={open.plan === 'platinum' ? 'bg-slate-300 text-slate-900' : 'bg-yellow-400 text-yellow-950'}>{open.plan} plan</Badge>
              <Badge variant={open.status === 'pending_review' ? 'default' : 'secondary'}>{open.status.replace('_', ' ')}</Badge>
            </CardContent></Card>
            <div className="grid gap-3 lg:grid-cols-2">
              <Box title="Personal information" rows={[['Phone', open.phone], ['Country', open.country], ['City', open.city], ['Date of birth', open.date_of_birth], ['Teaching languages', open.teaching_languages?.join(', ')], ['Links', open.links]]} />
              <Box title="Teaching" rows={[['Expertise', open.expertise], ['Experience', `${open.years_experience} years`], ['Student levels', open.student_levels?.join(', ')], ['Taught before', open.taught_before ? 'Yes' : 'No'], ['Subjects', open.subjects], ['Qualifications', open.qualifications]]} />
              <Box title="Availability" rows={[['Days', open.availability_days?.join(', ')], ['Times', open.availability_times], ['Time zone', open.time_zone]]} />
              <Card><CardContent className="space-y-2 p-4"><p className="font-semibold">Identity & documents</p>
                <div className="flex flex-wrap gap-2">
                  {urls.id ? <Button size="sm" variant="outline" asChild><a href={urls.id} target="_blank" rel="noreferrer">ID document</a></Button> : <span className="text-muted-foreground">No ID document</span>}
                  {urls.selfie && <Button size="sm" variant="outline" asChild><a href={urls.selfie} target="_blank" rel="noreferrer">Selfie</a></Button>}
                  {Object.keys(urls).filter((k) => k.startsWith('cert')).map((k, i) => urls[k] && <Button key={k} size="sm" variant="outline" asChild><a href={urls[k]!} target="_blank" rel="noreferrer">Certificate {i + 1}</a></Button>)}
                </div></CardContent></Card>
            </div>
            <Card><CardContent className="grid gap-4 p-4 lg:grid-cols-3">
              {[['Professional background', open.background], ['Why qualified', open.why_qualified], ['Biography', open.bio]].map(([k, v]) => (
                <div key={k as string}><p className="font-semibold">{k}</p><p className="mt-1 whitespace-pre-wrap break-words text-muted-foreground">{v || '—'}</p></div>))}
            </CardContent></Card>
            <Card><CardContent className="space-y-3 p-4"><p className="font-semibold">Videos</p>
              {(() => { const vids = ['video0', 'video1', 'video2', 'video'].filter((k) => urls[k]);
                return vids.length === 0 ? <p className="text-muted-foreground">No videos uploaded.</p> :
                  <div className="grid gap-3 md:grid-cols-3">{vids.map((k, i) => <div key={k}><p className="mb-1 text-xs text-muted-foreground">Video {i + 1}</p><video src={urls[k]!} controls preload="metadata" className="aspect-video w-full rounded-lg bg-muted" /></div>)}</div>; })()}
            </CardContent></Card>
            <Card><CardContent className="space-y-3 p-4"><p className="font-semibold">Decision</p>
              <Textarea placeholder="Reason for the applicant (required to reject or request changes)" value={reason} onChange={(e) => setReason(e.target.value)} />
              <Textarea placeholder="Internal review notes (staff only)" value={notes} onChange={(e) => setNotes(e.target.value)} />
              <div className="flex flex-wrap gap-2"><Button onClick={() => decide('approved')}>Approve</Button><Button variant="outline" onClick={() => decide('changes_requested')}>Request more info</Button><Button variant="destructive" onClick={() => decide('rejected')}>Reject</Button>{open.status === 'approved' && <Button variant="outline" onClick={() => decide('suspended')}>Suspend</Button>}</div>
            </CardContent></Card>
          </div>) : apps.length === 0 ? <p className="text-muted-foreground text-sm">No applications yet.</p> : apps.map((a) => (
            <Card key={a.id}><CardContent className="p-4 flex flex-wrap items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">{(a.display_name || a.legal_name || '?').slice(0, 2).toUpperCase()}</span>
              <div className="flex-1 min-w-0"><p className="font-semibold truncate">{a.display_name || a.legal_name}</p><p className="text-xs text-muted-foreground truncate">{a.expertise} · {a.city}, {a.country} · {a.years_experience} yrs · {(a.intro_video_paths ?? []).length} video(s) · {new Date(a.created_at).toLocaleDateString()}</p></div>
              <Badge className={a.plan === 'platinum' ? 'bg-slate-300 text-slate-900' : 'bg-yellow-400 text-yellow-950'}>{a.plan}</Badge>
              <Badge variant={a.status === 'pending_review' ? 'default' : 'secondary'}>{a.status.replace('_', ' ')}</Badge>
              <Button size="sm" onClick={() => view(a)}>Review</Button>
            </CardContent></Card>))}
        </TabsContent>
        <TabsContent value="courses" className="space-y-3">
          {courses.length === 0 && <p className="text-muted-foreground text-sm">No courses yet.</p>}
          {courses.map((c) => (<Card key={c.id}><CardContent className="p-4 flex flex-wrap items-center gap-3">
            <div className="flex-1 min-w-0"><a href={`/academy/course/${c.id}`} target="_blank" rel="noreferrer" className="font-semibold hover:underline">{c.title}</a><p className="text-xs text-muted-foreground">{c.category} · ${Number(c.price).toFixed(2)}</p></div>
            <Badge variant="secondary">{c.status.replace('_', ' ')}</Badge>
            {c.status !== 'published' && <Button size="sm" onClick={() => reviewCourse(c.id, 'published')}>Approve & Publish</Button>}
            {c.status === 'pending_review' && <Button size="sm" variant="outline" onClick={() => reviewCourse(c.id, 'changes_requested')}>Request changes</Button>}
            {c.status === 'published' && <Button size="sm" variant="outline" onClick={() => reviewCourse(c.id, 'unpublished')}>Unpublish</Button>}
            {c.status !== 'rejected' && <Button size="sm" variant="destructive" onClick={() => reviewCourse(c.id, 'rejected')}>Reject</Button>}
          </CardContent></Card>))}
        </TabsContent>
      </Tabs>
    </div>
  );
};
export default AdminAcademy;
