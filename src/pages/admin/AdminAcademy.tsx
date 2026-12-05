import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { db, signedUrl } from '@/lib/academy';
import { readAllPages } from '@/lib/paginatedRead';
import { academyManagementStats } from '@/lib/adminAcademyStats';

const AdminAcademy = () => {
  const [apps, setApps] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [open, setOpen] = useState<any>(null);
  const [urls, setUrls] = useState<Record<string, string | null>>({});
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');

  const [enrolls, setEnrolls] = useState<any[]>([]);
  const load = async () => {
    try {
      const [a, c, e] = await Promise.all([
        readAllPages<any>((f, t) => db.from('instructor_applications').select('*').order('created_at', { ascending: false }).order('id').range(f, t)),
        readAllPages<any>((f, t) => db.from('academy_courses').select('*').order('created_at', { ascending: false }).order('id').range(f, t)),
        readAllPages<any>((f, t) => db.from('academy_enrollments').select('id,course_id,student_id,created_at').order('id').range(f, t)),
      ]);
      setApps(a); setCourses(c); setEnrolls(e);
    } catch (err: any) { toast.error(`Could not load Academy data: ${err.message}`); }
  };
  useEffect(() => { load(); }, []);

  const view = async (a: any) => {
    setOpen(a); setReason(a.review_reason ?? ''); setNotes(a.internal_notes ?? '');
    const certs = await Promise.all((a.certificate_paths ?? []).map((p: string) => signedUrl('academy-applications', p)));
    const u: Record<string, string | null> = { id: await signedUrl('academy-applications', a.id_document_path), selfie: await signedUrl('academy-applications', a.selfie_path), video: await signedUrl('academy-applications', a.intro_video_path) };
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
  const listValue = enrolls.reduce((sum, e) => sum + Number(courses.find((c) => c.id === e.course_id)?.price ?? 0), 0);
  const perCourse = courses.map((c) => { const n = enrolls.filter((e) => e.course_id === c.id).length; return { ...c, n, value: n * Number(c.price) }; }).sort((x, y) => y.value - x.value);
  const Stat = ({ label, value, tone }: { label: string; value: React.ReactNode; tone: string }) => (
    <Card className={`border-l-4 ${tone}`}><CardContent className="p-4"><p className="text-xs text-muted-foreground">{label}</p><p className="text-2xl font-bold mt-1">{value}</p></CardContent></Card>);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Fivesom Academy</h1>
      <Tabs defaultValue="overview">
        <TabsList className="flex-wrap h-auto"><TabsTrigger value="overview">Overview</TabsTrigger><TabsTrigger value="money">Course sales</TabsTrigger><TabsTrigger value="apps">Instructor Applications {pending > 0 && <Badge className="ml-2">{pending}</Badge>}</TabsTrigger><TabsTrigger value="courses">Courses</TabsTrigger></TabsList>
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <Stat label="Approved instructors" value={st.approved} tone="border-l-green-500" />
            <Stat label="Pending applications" value={st.pending} tone="border-l-amber-500" />
            <Stat label="Golden plan" value={st.golden} tone="border-l-yellow-400" />
            <Stat label="Platinum plan" value={st.platinum} tone="border-l-slate-300" />
            <Stat label="Courses" value={st.courses} tone="border-l-blue-500" />
            <Stat label="Published courses" value={st.published} tone="border-l-blue-400" />
            <Stat label="Students (unique)" value={st.students} tone="border-l-purple-500" />
            <Stat label="Enrollments" value={st.enrollments} tone="border-l-purple-400" />
          </div>
          <Card><CardContent className="p-4"><p className="font-semibold mb-3">Instructors by plan</p>
            {apps.filter((a) => a.status === 'approved').length === 0 ? <p className="text-sm text-muted-foreground">No approved instructors yet.</p> :
            <div className="divide-y">{apps.filter((a) => a.status === 'approved').map((a) => (<div key={a.id} className="py-2 flex items-center gap-3 text-sm"><span className="flex-1">{a.display_name || a.legal_name}</span><Badge className={a.plan === 'platinum' ? 'bg-slate-300 text-slate-900' : 'bg-yellow-400 text-yellow-950'}>{a.plan}</Badge><span className="text-muted-foreground">{courses.filter((c) => c.instructor_id === a.user_id).length} courses</span></div>))}</div>}
          </CardContent></Card>
        </TabsContent>
        <TabsContent value="money" className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <Stat label="Paid-course enrollments" value={st.pricedEnrollments} tone="border-l-green-500" />
            <Stat label="Free enrollments" value={st.freeEnrollments} tone="border-l-blue-500" />
            <Stat label="Value at current prices" value={`$${listValue.toFixed(2)}`} tone="border-l-amber-500" />
            <Stat label="Verified payments" value="Not recorded" tone="border-l-red-500" />
          </div>
          <p className="text-xs text-muted-foreground">Enrollment records do not store the amount paid, so this value uses each course's current price and is not confirmed income.</p>
          <Card><CardContent className="p-0"><table className="w-full text-sm"><thead><tr className="text-left text-muted-foreground border-b"><th className="p-3">Course</th><th className="p-3">Price</th><th className="p-3">Students</th><th className="p-3">Value</th></tr></thead>
            <tbody>{perCourse.map((c) => (<tr key={c.id} className="border-b last:border-0"><td className="p-3">{c.title}</td><td className="p-3">{Number(c.price) === 0 ? 'Free' : `$${Number(c.price).toFixed(2)}`}</td><td className="p-3">{c.n}</td><td className="p-3 font-semibold">${c.value.toFixed(2)}</td></tr>))}</tbody></table></CardContent></Card>
        </TabsContent>
        <TabsContent value="apps" className="space-y-3">
          {open ? (<Card><CardContent className="p-5 space-y-3 text-sm">
            <Button size="sm" variant="ghost" onClick={() => setOpen(null)}>← Back</Button>
            <h2 className="text-xl font-bold">{open.legal_name} ({open.display_name}) — {open.plan} plan</h2>
            <div className="grid sm:grid-cols-2 gap-2">
              {[['Phone', open.phone], ['Location', `${open.city}, ${open.country}`], ['Date of birth', open.date_of_birth], ['Languages', open.teaching_languages?.join(', ')], ['Subjects', open.subjects], ['Expertise', open.expertise], ['Experience', `${open.years_experience} years`], ['Levels', open.student_levels?.join(', ')], ['Taught before', open.taught_before ? 'Yes' : 'No'], ['Availability', `${open.availability_days?.join(', ')} ${open.availability_times ?? ''} ${open.time_zone ?? ''}`], ['Links', open.links]].map(([k, v]) => <p key={k as string}><b>{k}:</b> {v || '—'}</p>)}
            </div>
            <p><b>Background:</b> {open.background}</p><p><b>Qualifications:</b> {open.qualifications || '—'}</p><p><b>Why qualified:</b> {open.why_qualified}</p><p><b>Bio:</b> {open.bio}</p>
            <div className="flex flex-wrap gap-3">{urls.id && <a className="text-primary" href={urls.id} target="_blank" rel="noreferrer">ID document</a>}{urls.selfie && <a className="text-primary" href={urls.selfie} target="_blank" rel="noreferrer">Selfie</a>}
              {Object.keys(urls).filter((k) => k.startsWith('cert')).map((k, i) => urls[k] && <a key={k} className="text-primary" href={urls[k]!} target="_blank" rel="noreferrer">Certificate {i + 1}</a>)}</div>
            {urls.video && <video src={urls.video} controls className="w-full max-h-96 rounded-lg bg-muted" />}
            <Textarea placeholder="Reason for the applicant (required to reject or request changes)" value={reason} onChange={(e) => setReason(e.target.value)} />
            <Textarea placeholder="Internal review notes (staff only)" value={notes} onChange={(e) => setNotes(e.target.value)} />
            <div className="flex flex-wrap gap-2"><Button onClick={() => decide('approved')}>Approve</Button><Button variant="outline" onClick={() => decide('changes_requested')}>Request more info</Button><Button variant="destructive" onClick={() => decide('rejected')}>Reject</Button>{open.status === 'approved' && <Button variant="outline" onClick={() => decide('suspended')}>Suspend</Button>}</div>
          </CardContent></Card>) : apps.length === 0 ? <p className="text-muted-foreground text-sm">No applications yet.</p> : apps.map((a) => (
            <Card key={a.id}><CardContent className="p-4 flex flex-wrap items-center gap-3">
              <div className="flex-1 min-w-0"><p className="font-semibold">{a.legal_name}</p><p className="text-xs text-muted-foreground">{a.expertise} · {a.plan} · {new Date(a.created_at).toLocaleString()}</p></div>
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
