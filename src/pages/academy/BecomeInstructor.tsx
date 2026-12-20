import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import SEO from '@/components/SEO';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { CalendarDays, Check, FileText, GraduationCap, Loader2, ShieldCheck, Upload, User, Video, X } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { ACADEMY_PLANS, AcademyPlan, db, uploadAcademyFile } from '@/lib/academy';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];
const MAX_VIDEO_MB = 50;
const STEPS = [{ label: 'About you' }, { label: 'Teaching' }, { label: 'Videos & files' }, { label: 'Plan & submit' }];
const VIDEO_SLOTS = [
  { title: 'Introduction', hint: 'Introduce yourself to students.' },
  { title: 'Teaching sample', hint: 'Teach a short topic.' },
  { title: 'Extra sample', hint: 'Any other example of your work.' },
];
type VideoSlot = { file?: File; preview?: string; path?: string } | null;

const BecomeInstructor = () => {
  const { user } = useAuth();
  const [existing, setExisting] = useState<any>(undefined);
  const [f, setF] = useState<Record<string, string>>({});
  const [levels, setLevels] = useState<string[]>([]);
  const [days, setDays] = useState<string[]>([]);
  const [taught, setTaught] = useState(false);
  const [idDoc, setIdDoc] = useState<File | null>(null);
  const [selfie, setSelfie] = useState<File | null>(null);
  const [certs, setCerts] = useState<File[]>([]);
  const [videos, setVideos] = useState<VideoSlot[]>([null, null, null]);
  const [params, setParams] = useSearchParams();
  const step = Math.min(STEPS.length - 1, Math.max(0, (parseInt(params.get('step') ?? '1') || 1) - 1));
  const setStep = (i: number) => setParams((p) => { const n = new URLSearchParams(p); n.set('step', String(i + 1)); return n; }, { replace: true });
  const [plan, setPlan] = useState<AcademyPlan | null>('golden');
  const [agree, setAgree] = useState({ terms: false, copyright: false, accurate: false });
  const [busy, setBusy] = useState('');

  useEffect(() => {
    if (!user) return;
    db.from('instructor_applications').select('*').eq('user_id', user.id).maybeSingle().then(({ data }: any) => {
      setExisting(data ?? null);
      if (!data || !['changes_requested', 'rejected'].includes(data.status)) return;
      setF((p) => ({ ...p, legal_name: data.legal_name, display_name: data.display_name, phone: data.phone, country: data.country, city: data.city, dob: data.date_of_birth ?? '',
        languages: (data.teaching_languages ?? []).join(', '), subjects: data.subjects, expertise: data.expertise, years: String(data.years_experience ?? ''), background: data.background,
        qualifications: data.qualifications ?? '', why: data.why_qualified, bio: data.bio, links: data.links ?? '', times: data.availability_times ?? '', tz: data.time_zone ?? '' }));
      setLevels(data.student_levels ?? []); setDays(data.availability_days ?? []); setTaught(!!data.taught_before); if (data.plan) setPlan(data.plan);
      const saved: string[] = data.intro_video_paths ?? [];
      setVideos([0, 1, 2].map((i) => (saved[i] ? { path: saved[i] } : null)));
    });
    db.from('profiles').select('full_name, location').eq('id', user.id).maybeSingle().then(({ data }: any) => {
      if (data) setF((p) => ({ legal_name: data.full_name ?? '', display_name: data.full_name ?? '', country: data.location ?? '', ...p }));
    });
  }, [user]);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF((p) => ({ ...p, [k]: e.target.value }));
  const toggle = (arr: string[], setArr: (v: string[]) => void, v: string) => setArr(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  const pickVideo = (i: number, file: File | null) => {
    if (!file) return;
    if (!file.type.startsWith('video/')) { toast.error('Please choose a video file.'); return; }
    if (file.size > MAX_VIDEO_MB * 1024 * 1024) { toast.error(`Each video must be ${MAX_VIDEO_MB} MB or smaller.`); return; }
    setVideos((v) => v.map((x, j) => (j === i ? { file, preview: URL.createObjectURL(file) } : x)));
  };
  const removeVideo = (i: number) => setVideos((v) => v.map((x, j) => (j === i ? null : x)));

  const submit = async () => {
    if (!user) return;
    try {
      setBusy('Uploading ID…');
      const id_document_path = idDoc ? await uploadAcademyFile('academy-applications', user.id, idDoc, 'id') : existing?.id_document_path ?? '';
      const selfie_path = selfie ? await uploadAcademyFile('academy-applications', user.id, selfie, 'id') : existing?.selfie_path ?? null;
      setBusy('Uploading certificates…');
      const certificate_paths: string[] = certs.length ? [] : existing?.certificate_paths ?? [];
      for (const c of certs) certificate_paths.push(await uploadAcademyFile('academy-applications', user.id, c, 'certificates'));
      const intro_video_path = existing?.intro_video_path ?? '';
      const intro_video_paths: string[] = [];
      const chosen = videos.filter(Boolean) as NonNullable<VideoSlot>[];
      for (let i = 0; i < chosen.length; i++) {
        setBusy(`Uploading video ${i + 1} of ${chosen.length}…`);
        intro_video_paths.push(chosen[i].file ? await uploadAcademyFile('academy-applications', user.id, chosen[i].file!, 'videos') : chosen[i].path!);
      }
      setBusy('Submitting…');
      const row = {
        user_id: user.id, legal_name: f.legal_name ?? '', display_name: f.display_name ?? '', phone: f.phone ?? '', country: f.country ?? '', city: f.city ?? '',
        date_of_birth: f.dob || null, teaching_languages: (f.languages ?? '').split(',').map((s) => s.trim()).filter(Boolean),
        subjects: f.subjects ?? '', expertise: f.expertise ?? '', years_experience: parseInt(f.years) || 0, background: f.background ?? '',
        student_levels: levels, qualifications: f.qualifications || null, taught_before: taught, why_qualified: f.why ?? '', bio: f.bio ?? '',
        links: f.links || null, availability_days: days, availability_times: f.times || null, time_zone: f.tz || null,
        id_document_path, selfie_path, certificate_paths, intro_video_path, intro_video_paths, plan: plan ?? 'golden', status: 'pending_review',
      };
      const q = existing ? db.from('instructor_applications').update(row).eq('id', existing.id) : db.from('instructor_applications').insert(row);
      const { error } = await q;
      if (error) throw new Error(error.message);
      const { data } = await db.from('instructor_applications').select('*').eq('user_id', user.id).maybeSingle();
      if (data?.status !== 'pending_review') throw new Error('Application could not be confirmed. Please try again.');
      setExisting(data);
      toast.success('Your instructor application has been submitted successfully. No payment is needed now.');
    } catch (e: any) { toast.error(e.message || 'Submission failed'); }
    finally { setBusy(''); }
  };

  const shell = (children: React.ReactNode) => (
    <div className="min-h-screen bg-background"><SEO title="Become an Instructor — Fivesom Academy" description="Apply to teach on Fivesom Academy." canonical="/academy/become-instructor" />
      <Navbar /><main className="max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-5">{children}</main><Footer /></div>
  );

  if (!user) return shell(<Card><CardContent className="p-8 text-center space-y-3"><p>Sign in to apply as an instructor.</p><Button asChild><Link to="/login">Sign in</Link></Button></CardContent></Card>);
  if (existing === undefined) return shell(<Loader2 className="h-6 w-6 animate-spin mx-auto" />);
  const approveNow = async () => {
    setBusy('Approving…');
    const { error } = await db.rpc('review_instructor_application', { _id: existing.id, _decision: 'approved', _reason: null, _notes: 'Approved instantly (testing)' });
    setBusy('');
    if (error) { toast.error(error.message.includes('authorized') ? 'Only Fivesom Admin or Founder can approve instantly.' : error.message); return; }
    const { data } = await db.from('instructor_applications').select('*').eq('user_id', user.id).maybeSingle();
    setExisting(data); toast.success('Approved. You can now add lessons in Instructor Studio.');
  };
  if (existing && !['changes_requested', 'rejected'].includes(existing.status)) return shell(
    <div className="min-h-[60vh] flex items-center justify-center py-10">
    <Card className="w-full max-w-2xl rounded-3xl border-primary/20 shadow-xl"><CardContent className="p-8 sm:p-12 space-y-6 text-center">
      <div className="mx-auto h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center text-3xl">{existing.status === 'approved' ? '🎓' : '⏳'}</div>
      <h1 className="text-2xl sm:text-3xl font-bold capitalize">Instructor application: {existing.status.replace('_', ' ')}</h1>
      {existing.status === 'pending_review' && <>
        <p className="text-muted-foreground">Your application was submitted successfully. The Fivesom team will review it soon.</p>
        <Button size="lg" className="w-full sm:w-auto" disabled={!!busy} onClick={approveNow}>{busy || 'Approve now (Admin / Founder)'}</Button>
      </>}
      {existing.status === 'approved' && <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Button size="lg" asChild><Link to="/academy/studio">Open Instructor Studio — add lessons</Link></Button>
        <Button size="lg" variant="outline" asChild><Link to="/academy">View Academy</Link></Button>
      </div>}
      {existing.review_reason && <p className="text-sm">Note from Fivesom: {existing.review_reason}</p>}
    </CardContent></Card></div>);

  const field = (k: string, label: string, props: any = {}) => (
    <div className="space-y-1.5"><Label htmlFor={k}>{label}</Label><Input id={k} value={f[k] ?? ''} onChange={set(k)} {...props} /></div>);
  const area = (k: string, label: string, rows = 3) => (
    <div className="space-y-1.5 sm:col-span-2"><Label htmlFor={k}>{label}</Label><Textarea id={k} rows={rows} value={f[k] ?? ''} onChange={set(k)} /></div>);
  const block = (Icon: React.ElementType, title: string, hint: string, children: React.ReactNode) => (
    <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
      <div className="mb-4 flex items-start gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon className="h-4 w-4" /></span>
        <div><h2 className="font-bold leading-tight">{title}</h2><p className="text-xs text-muted-foreground">{hint}</p></div></div>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </section>);
  const fileInput = (id: string, label: string, accept: string, onChange: (files: FileList | null) => void, hint?: string, multiple = false) => (
    <div className="space-y-1.5"><Label htmlFor={id}>{label}</Label><Input id={id} type="file" accept={accept} multiple={multiple} onChange={(e) => onChange(e.target.files)} />{hint && <p className="text-xs text-muted-foreground">{hint}</p>}</div>);

  const missing = (i: number): string | null => {
    const need = (keys: [string, string][]) => keys.find(([k]) => !(f[k] ?? '').trim())?.[1];
    if (i === 0) {
      const m = need([['legal_name', 'Full legal name'], ['display_name', 'Display name'], ['phone', 'Phone'], ['country', 'Country'], ['city', 'City'], ['languages', 'Teaching languages']]);
      if (m) return m;
      if (!idDoc && !existing?.id_document_path) return 'Government-issued ID';
    }
    if (i === 1) {
      const m = need([['subjects', 'Subjects you can teach'], ['expertise', 'Area of expertise'], ['years', 'Years of experience'], ['background', 'Professional background'], ['why', 'What makes you qualified'], ['bio', 'Instructor biography']]);
      if (m) return m;
      if (levels.length === 0) return 'Student levels';
    }
    if (i === 3) {
      if (!plan) return 'A plan';
      if (!agree.terms || !agree.copyright || !agree.accurate) return 'All three confirmations';
    }
    return null;
  };
  const go = (to: number) => {
    for (let i = 0; i < to; i++) { const m = missing(i); if (m) { toast.error(`${m} is required.`); setStep(i); return; } }
    setStep(to); window.scrollTo({ top: 0 });
  };
  const trySubmit = () => { for (let i = 0; i < STEPS.length; i++) { const m = missing(i); if (m) { toast.error(`${m} is required.`); setStep(i); return; } } submit(); };

  return shell(<>
    <div><h1 className="text-2xl font-bold sm:text-3xl">Become an Instructor</h1>
      <p className="mt-1 text-sm text-muted-foreground">Four short steps. Fields marked * are required. No payment is needed now. <Link to="/academy/instructor-guide" className="font-semibold text-primary underline-offset-2 hover:underline">See the animated guide</Link></p>
      {existing?.review_reason && <p className="mt-3 rounded-lg border border-border p-3 text-sm">Fivesom asked for changes: {existing.review_reason}</p>}</div>

    <nav aria-label="Application steps" className="grid grid-cols-4 gap-2">
      {STEPS.map((s, i) => (
        <button key={s.label} type="button" onClick={() => go(i)} aria-current={step === i ? 'step' : undefined}
          className={`rounded-xl border p-2 text-left transition sm:p-3 ${step === i ? 'border-primary bg-primary/10' : i < step ? 'border-primary/40' : 'border-border'}`}>
          <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${i <= step ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>{i < step ? <Check className="h-3.5 w-3.5" /> : i + 1}</span>
          <span className="mt-1.5 block truncate text-xs font-semibold sm:text-sm">{s.label}</span>
        </button>))}
    </nav>

    {step === 0 && <div className="space-y-4">
      {block(User, 'Personal information', 'Who you are and how students will see you.', <>
        {field('legal_name', 'Full legal name *')}{field('display_name', 'Professional / display name *')}
        {field('phone', 'Phone with country code *', { placeholder: '+252 61 …' })}{field('dob', 'Date of birth', { type: 'date' })}
        {field('country', 'Country *')}{field('city', 'City *')}
        <div className="sm:col-span-2">{field('languages', 'Teaching language(s) * (comma separated)', { placeholder: 'Somali, English' })}</div>
      </>)}
      {block(ShieldCheck, 'Identity verification', 'Private — only Fivesom staff can see these files.', <>
        {fileInput('id_doc', 'Government-issued ID *', 'image/*,application/pdf', (fl) => setIdDoc(fl?.[0] ?? null), existing?.id_document_path && !idDoc ? 'Already uploaded. Choose a file only to replace it.' : undefined)}
        {fileInput('selfie', 'Selfie / verification photo', 'image/*', (fl) => setSelfie(fl?.[0] ?? null), existing?.selfie_path && !selfie ? 'Already uploaded.' : undefined)}
      </>)}
    </div>}

    {step === 1 && <div className="space-y-4">
      {block(GraduationCap, 'Teaching experience', 'What you teach and why you are qualified.', <>
        {area('subjects', 'What subjects or skills can you teach? *', 2)}
        {field('expertise', 'Area of expertise *')}{field('years', 'Years of experience *', { type: 'number', min: 0 })}
        {area('background', 'Professional background *')}
        {area('why', 'What makes you qualified to teach this subject? *')}
        {area('qualifications', 'Qualifications or certificates', 2)}
        <div className="space-y-2 sm:col-span-2"><Label>Student levels you can teach *</Label><div className="flex flex-wrap gap-2">{LEVELS.map((l) => (
          <label key={l} className={`flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-sm ${levels.includes(l) ? 'border-primary bg-primary/10' : 'border-border'}`}><Checkbox checked={levels.includes(l)} onCheckedChange={() => toggle(levels, setLevels, l)} />{l}</label>))}</div></div>
        <label className="flex items-center gap-2 text-sm sm:col-span-2"><Checkbox checked={taught} onCheckedChange={(v) => setTaught(!!v)} /> I have taught students before</label>
      </>)}
      {block(CalendarDays, 'Availability for live classes', 'When students can expect you online.', <>
        <div className="space-y-2 sm:col-span-2"><Label>Available days</Label><div className="flex flex-wrap gap-2">{DAYS.map((d) => (
          <label key={d} className={`flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-sm ${days.includes(d) ? 'border-primary bg-primary/10' : 'border-border'}`}><Checkbox checked={days.includes(d)} onCheckedChange={() => toggle(days, setDays, d)} />{d}</label>))}</div></div>
        {field('times', 'Preferred teaching times', { placeholder: '18:00–20:00' })}{field('tz', 'Time zone', { placeholder: 'EAT (UTC+3)' })}
      </>)}
      {block(User, 'About you', 'Shown to students on your instructor profile.', <>
        {area('bio', 'Instructor biography *', 4)}
        <div className="sm:col-span-2">{field('links', 'Website or social media links')}</div>
      </>)}
    </div>}

    {step === 2 && <div className="space-y-4">
      <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
        <div className="mb-4 flex items-start gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Video className="h-4 w-4" /></span>
          <div><h2 className="font-bold leading-tight">Your videos (up to 3)</h2><p className="text-xs text-muted-foreground">Optional but recommended. Each video up to {MAX_VIDEO_MB} MB. Only Fivesom staff will see them.</p></div></div>
        <div className="grid gap-3 sm:grid-cols-3">{VIDEO_SLOTS.map((slot, i) => { const v = videos[i]; return (
          <div key={slot.title} className="flex flex-col gap-2 rounded-xl border border-dashed border-border p-3">
            <p className="text-sm font-semibold">Video {i + 1} · {slot.title}</p><p className="text-xs text-muted-foreground">{slot.hint}</p>
            {v?.preview ? <video src={v.preview} controls className="aspect-video w-full rounded-lg bg-muted" />
              : v?.path ? <div className="flex aspect-video items-center justify-center rounded-lg bg-primary/10 text-xs font-medium text-primary"><Check className="mr-1 h-4 w-4" />Already uploaded</div>
              : <label htmlFor={`video${i}`} className="flex aspect-video cursor-pointer flex-col items-center justify-center rounded-lg bg-muted text-xs text-muted-foreground hover:bg-muted/70"><Upload className="mb-1 h-5 w-5" />Choose video</label>}
            <input id={`video${i}`} type="file" accept="video/*" aria-label={`Video ${i + 1}`} className="sr-only" onChange={(e) => { pickVideo(i, e.target.files?.[0] ?? null); e.target.value = ''; }} />
            {v && <div className="flex items-center gap-2"><p className="min-w-0 flex-1 truncate text-xs">{v.file?.name ?? 'Saved video'}</p>
              <Button type="button" size="sm" variant="ghost" aria-label={`Remove video ${i + 1}`} onClick={() => removeVideo(i)}><X className="h-4 w-4" /></Button></div>}
          </div>); })}</div>
      </section>
      {block(FileText, 'Certificates and documents', 'Diplomas, certificates, portfolio or CV.', <>
        <div className="sm:col-span-2">{fileInput('certs', 'Upload files', 'image/*,application/pdf', (fl) => setCerts(Array.from(fl ?? [])),
          certs.length ? `${certs.length} file(s) selected.` : existing?.certificate_paths?.length ? `${existing.certificate_paths.length} file(s) already uploaded. Choosing new files replaces them.` : 'You can choose several files.', true)}</div>
      </>)}
    </div>}

    {step === 3 && <div className="space-y-4">
      <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
        <h2 className="mb-3 font-bold">Choose your plan *</h2>
        <div className="grid gap-3 md:grid-cols-2">{(Object.keys(ACADEMY_PLANS) as AcademyPlan[]).map((k) => { const p = ACADEMY_PLANS[k]; return (
          <button key={k} type="button" aria-pressed={plan === k} onClick={() => setPlan(k)} className={`rounded-xl border-2 p-4 text-left transition ${plan === k ? 'border-primary bg-primary/5' : 'border-border'}`}>
            <h3 className="text-lg font-bold">{p.name}</h3>
            <p><span className="text-2xl font-bold">${p.firstMonth}</span> first month, then <b>${p.price}/month</b></p>
            <ul className="mt-3 space-y-1 text-sm">{p.features.map((x) => <li key={x} className="flex gap-2"><Check className="h-4 w-4 shrink-0 text-primary" />{x}</li>)}</ul>
          </button>); })}</div>
        <p className="mt-3 text-xs text-muted-foreground">Monthly recurring subscription. Renews each month on the date your plan is activated; cancel any time before renewal. Publishing is only activated after Fivesom approves your application. If an application is rejected, any plan payment is refunded.</p>
      </section>
      <section className="space-y-2 rounded-2xl border border-border bg-card p-4 sm:p-5">
        <h2 className="mb-1 font-bold">Confirm *</h2>
        <label className="flex gap-2 text-sm"><Checkbox checked={agree.terms} onCheckedChange={(v) => setAgree({ ...agree, terms: !!v })} /> I agree to the Fivesom Academy Instructor Terms.</label>
        <label className="flex gap-2 text-sm"><Checkbox checked={agree.copyright} onCheckedChange={(v) => setAgree({ ...agree, copyright: !!v })} /> I own or have the rights to all course content I publish.</label>
        <label className="flex gap-2 text-sm"><Checkbox checked={agree.accurate} onCheckedChange={(v) => setAgree({ ...agree, accurate: !!v })} /> I confirm the information I submitted is accurate.</label>
      </section>
    </div>}

    <div className="sticky bottom-0 z-10 -mx-4 flex gap-3 border-t border-border bg-background/95 px-4 py-3 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0">
      {step > 0 && <Button type="button" variant="outline" className="flex-1 sm:flex-none" disabled={!!busy} onClick={() => go(step - 1)}>Back</Button>}
      {step < STEPS.length - 1
        ? <Button type="button" className="flex-1 sm:ml-auto sm:flex-none" onClick={() => go(step + 1)}>Next: {STEPS[step + 1].label}</Button>
        : <Button type="button" className="flex-1 sm:ml-auto sm:flex-none" disabled={!!busy} onClick={trySubmit}>{busy ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />{busy}</> : 'Submit application'}</Button>}
    </div>
  </>);
};
export default BecomeInstructor;
