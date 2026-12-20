import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Briefcase, CalendarDays, Check, ChevronLeft, ChevronRight, ClipboardCheck, FileText, GraduationCap, IdCard, Pause, Play, Search, ShieldCheck, Upload, User, Video, Wallet } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { ACADEMY_PLANS, type AcademyPlan } from '@/lib/academy';

type Icon = React.ElementType;

const ADS: { Icon: Icon; tag: string; title: string; text: string; chips: string[]; to: string; cta: string }[] = [
  { Icon: Search, tag: 'Marketplace', title: 'Hire skilled freelancers', text: 'Browse published gigs, compare Basic, Standard and Premium packages and order the one that fits.', chips: ['Three clear packages', 'Chat with the seller', 'Pay with mobile money'], to: '/explore', cta: 'Explore gigs' },
  { Icon: Briefcase, tag: 'Jobs', title: 'Post a job, receive proposals', text: 'Describe the work you need and let freelancers apply with their real profile and CV.', chips: ['Reviewed before going live', 'Real CVs', 'Hire inside Fivesom'], to: '/jobs', cta: 'See jobs' },
  { Icon: GraduationCap, tag: 'Academy', title: 'Learn skills clients pay for', text: 'Follow lessons, join live classes, chat with your course group and take exams.', chips: ['Live classes', 'Course chat', 'Exams & quizzes'], to: '/academy', cta: 'Visit Academy' },
  { Icon: Wallet, tag: 'Teach', title: 'Teach on Fivesom and earn', text: 'Publish courses, teach live and withdraw the confirmed payments of your own students.', chips: ['Your own Studio', 'Up to 10 students per live class', 'Withdraw from $20'], to: '/academy/become-instructor', cta: 'Apply to teach' },
];

type Item = { label: string; req?: boolean };
const STEPS: { label: string; Icon: Icon; title: string; text: string; tip: string; groups: { title: string; Icon: Icon; items: Item[] }[] }[] = [
  { label: 'About you', Icon: User, title: 'Tell us who you are', text: 'Start with your personal details and one identity document so Fivesom can confirm you are a real person.',
    tip: 'Your ID is private. Only Fivesom staff can see it.',
    groups: [
      { title: 'Personal information', Icon: User, items: [{ label: 'Full legal name', req: true }, { label: 'Professional / display name', req: true }, { label: 'Phone with country code', req: true }, { label: 'Country and city', req: true }, { label: 'Teaching language(s)', req: true }, { label: 'Date of birth' }] },
      { title: 'Identity verification', Icon: IdCard, items: [{ label: 'Government-issued ID (photo or PDF)', req: true }, { label: 'Selfie / verification photo' }] },
    ] },
  { label: 'Teaching', Icon: GraduationCap, title: 'Describe what you teach', text: 'Explain your subject, your experience and when you are available for live classes.',
    tip: 'Your biography is shown to students on your instructor profile, so write it for them.',
    groups: [
      { title: 'Teaching experience', Icon: GraduationCap, items: [{ label: 'Subjects or skills you can teach', req: true }, { label: 'Area of expertise', req: true }, { label: 'Years of experience', req: true }, { label: 'Professional background', req: true }, { label: 'What makes you qualified', req: true }, { label: 'Student levels you can teach', req: true }, { label: 'Qualifications or certificates' }] },
      { title: 'Availability & about you', Icon: CalendarDays, items: [{ label: 'Instructor biography', req: true }, { label: 'Available days and preferred times' }, { label: 'Time zone' }, { label: 'Website or social media links' }] },
    ] },
  { label: 'Videos & files', Icon: Video, title: 'Show how you teach', text: 'Add up to three short videos and any certificates. They help staff understand your teaching style.',
    tip: 'Videos are optional but recommended. Each video can be up to 50 MB and only Fivesom staff will see them.',
    groups: [
      { title: 'Your videos (up to 3)', Icon: Video, items: [{ label: 'Video 1 · Introduction — introduce yourself' }, { label: 'Video 2 · Teaching sample — teach a short topic' }, { label: 'Video 3 · Extra sample — any other example' }] },
      { title: 'Certificates and documents', Icon: FileText, items: [{ label: 'Diplomas, certificates, portfolio or CV (images or PDF)' }] },
    ] },
  { label: 'Plan & submit', Icon: ClipboardCheck, title: 'Choose a plan and send it', text: 'Pick the plan that matches how much you want to teach, tick the three confirmations and submit.',
    tip: 'No payment is needed when you apply. Publishing is activated only after Fivesom approves you.',
    groups: [
      { title: 'Choose your plan', Icon: BadgeCheck, items: [{ label: 'Golden or Platinum', req: true }] },
      { title: 'Confirm', Icon: ShieldCheck, items: [{ label: 'I agree to the Fivesom Academy Instructor Terms', req: true }, { label: 'I own or have the rights to my course content', req: true }, { label: 'The information I submitted is accurate', req: true }] },
    ] },
  { label: 'After you submit', Icon: BadgeCheck, title: 'Fivesom reviews your application', text: 'Staff read your details, watch your videos and check your documents before you can publish.',
    tip: 'If staff ask for changes, you will see their note on the application page and can edit and send it again.',
    groups: [
      { title: 'What happens next', Icon: ClipboardCheck, items: [{ label: 'Application submitted for review' }, { label: 'Fivesom staff review your details and files' }, { label: 'Approved: your Instructor Studio opens' }] },
      { title: 'Inside Instructor Studio', Icon: GraduationCap, items: [{ label: 'Create courses and upload lessons' }, { label: 'Schedule live classes and exams' }, { label: 'Course chat with your students' }, { label: 'Wallet for confirmed student payments' }] },
    ] },
];

const AD_MS = 5000;
const STEP_MS = 9000;

const InstructorGuide: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const step = Math.min(STEPS.length - 1, Math.max(0, (parseInt(params.get('step') ?? '1') || 1) - 1));
  const [ad, setAd] = React.useState(0);
  const [playing, setPlaying] = React.useState(true);
  const setStep = React.useCallback((i: number) => setParams((p) => { const n = new URLSearchParams(p); n.set('step', String(((i % STEPS.length) + STEPS.length) % STEPS.length + 1)); return n; }, { replace: true }), [setParams]);
  const pick = (i: number) => { setPlaying(false); setStep(i); };

  React.useEffect(() => { document.title = 'How to become an instructor | Fivesom'; }, []);
  React.useEffect(() => { const t = setTimeout(() => setAd((a) => (a + 1) % ADS.length), AD_MS); return () => clearTimeout(t); }, [ad]);
  React.useEffect(() => { if (!playing) return; const t = setTimeout(() => setStep(step + 1), STEP_MS); return () => clearTimeout(t); }, [playing, step, setStep]);

  const a = ADS[ad];
  const s = STEPS[step];
  let n = 0;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="mx-auto max-w-6xl space-y-14 px-4 pb-20 pt-24 sm:px-6 lg:px-8">
        <section aria-label="Fivesom services" className="space-y-4">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-primary/70 p-6 text-primary-foreground shadow-xl sm:p-10">
            <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-primary-foreground/10 guide-float" />
            <div className="pointer-events-none absolute -bottom-24 right-1/3 h-56 w-56 rounded-full bg-primary-foreground/10 guide-float" style={{ animationDelay: '1.5s' }} />
            <div key={ad} className="relative grid items-center gap-8 md:grid-cols-[1.3fr_1fr]">
              <div className="guide-in">
                <span className="inline-flex rounded-full bg-primary-foreground/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider">{a.tag}</span>
                <h1 className="mt-4 text-3xl font-bold leading-tight sm:text-5xl">{a.title}</h1>
                <p className="mt-3 max-w-xl text-sm text-primary-foreground/90 sm:text-lg">{a.text}</p>
                <Button asChild variant="secondary" size="lg" className="mt-6"><Link to={a.to}>{a.cta} <ArrowRight className="h-4 w-4" /></Link></Button>
              </div>
              <div className="relative flex flex-col items-start gap-3 md:items-end">
                <span className="guide-pop flex h-20 w-20 items-center justify-center rounded-3xl bg-primary-foreground/20 backdrop-blur sm:h-24 sm:w-24"><a.Icon className="h-10 w-10 sm:h-12 sm:w-12" /></span>
                {a.chips.map((c, i) => <span key={c} className="guide-in inline-flex items-center gap-2 rounded-full bg-primary-foreground px-4 py-2 text-sm font-semibold text-primary shadow-lg" style={{ animationDelay: `${0.25 + i * 0.15}s` }}><Check className="h-4 w-4" />{c}</span>)}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {ADS.map((x, i) => (
              <button key={x.tag} type="button" aria-pressed={ad === i} onClick={() => setAd(i)} className={`relative overflow-hidden rounded-xl border p-3 text-left transition ${ad === i ? 'border-primary bg-primary/10' : 'border-border bg-card hover:border-primary/40'}`}>
                <span className="flex items-center gap-2 text-sm font-semibold"><x.Icon className="h-4 w-4 text-primary" />{x.tag}</span>
                {ad === i && <span key={ad} className="guide-progress absolute inset-x-0 bottom-0 h-1 bg-primary" style={{ animationDuration: `${AD_MS}ms` }} />}
              </button>))}
          </div>
        </section>

        <section aria-labelledby="guide-title" className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">Step-by-step guide</p>
              <h2 id="guide-title" className="mt-1 text-2xl font-bold sm:text-4xl">How to become an instructor</h2>
              <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">Four short steps, then a review by Fivesom. Tap any step to see exactly what you need to prepare.</p>
            </div>
            <Button type="button" variant="outline" onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Pause guide' : 'Play guide'}>{playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}{playing ? 'Pause' : 'Play'}</Button>
          </div>

          <nav aria-label="Guide steps" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-5 sm:px-0">
            {STEPS.map((x, i) => (
              <button key={x.label} type="button" onClick={() => pick(i)} aria-current={step === i ? 'step' : undefined}
                className={`relative min-w-[8.5rem] shrink-0 overflow-hidden rounded-xl border p-3 text-left transition sm:min-w-0 ${step === i ? 'border-primary bg-primary/10' : i < step ? 'border-primary/40 bg-card' : 'border-border bg-card'}`}>
                <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${i <= step ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>{i < step ? <Check className="h-4 w-4" /> : i === STEPS.length - 1 ? <BadgeCheck className="h-4 w-4" /> : i + 1}</span>
                <span className="mt-2 block text-sm font-semibold">{x.label}</span>
                {step === i && playing && <span key={step} className="guide-progress absolute inset-x-0 bottom-0 h-1 bg-primary" style={{ animationDuration: `${STEP_MS}ms` }} />}
              </button>))}
          </nav>

          <div key={step} className="grid gap-6 lg:grid-cols-[1fr_1.25fr]">
            <div className="guide-in flex flex-col rounded-3xl border border-border bg-card p-5 sm:p-7">
              <span className="guide-pop flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground"><s.Icon className="h-7 w-7" /></span>
              <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-primary">{step < 4 ? `Step ${step + 1} of 4` : 'Review'}</p>
              <h3 className="mt-1 text-2xl font-bold">{s.title}</h3>
              <p className="mt-2 text-muted-foreground">{s.text}</p>
              <p className="mt-5 flex gap-2 rounded-xl bg-primary/10 p-3 text-sm"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />{s.tip}</p>
              <div className="mt-6 flex gap-2 lg:mt-auto lg:pt-6">
                <Button type="button" variant="outline" disabled={step === 0} onClick={() => pick(step - 1)}><ChevronLeft className="h-4 w-4" /> Back</Button>
                {step < STEPS.length - 1
                  ? <Button type="button" className="flex-1" onClick={() => pick(step + 1)}>Next: {STEPS[step + 1].label} <ChevronRight className="h-4 w-4" /></Button>
                  : <Button asChild className="flex-1"><Link to="/academy/become-instructor">Start my application <ArrowRight className="h-4 w-4" /></Link></Button>}
              </div>
            </div>

            <div className="space-y-4">
              {s.groups.map((g) => (
                <div key={g.title} className="guide-in rounded-3xl border border-border bg-card p-4 sm:p-5">
                  <div className="mb-3 flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary"><g.Icon className="h-4 w-4" /></span><h4 className="font-bold">{g.title}</h4></div>
                  {step === 2 && g.Icon === Video && <div className="mb-3 grid grid-cols-3 gap-2">{[0, 1, 2].map((i) => <div key={i} className="guide-pop flex aspect-video items-center justify-center rounded-lg bg-primary/10 text-primary" style={{ animationDelay: `${0.3 + i * 0.25}s` }}>{i === 0 ? <Play className="h-5 w-5" /> : <Upload className="h-5 w-5" />}</div>)}</div>}
                  {step === 3 && g.Icon === BadgeCheck && <div className="mb-3 grid gap-2 sm:grid-cols-2">{(Object.keys(ACADEMY_PLANS) as AcademyPlan[]).map((k, i) => { const p = ACADEMY_PLANS[k]; return (
                    <div key={k} className="guide-pop rounded-xl border-2 border-primary/30 p-3" style={{ animationDelay: `${0.3 + i * 0.25}s` }}>
                      <p className="font-bold">{p.name}</p>
                      <p className="text-sm"><span className="text-xl font-bold">${p.firstMonth}</span> first month, then ${p.price}/month</p>
                      <p className="mt-1 text-xs text-muted-foreground">{p.courses} course{p.courses > 1 ? 's' : ''} · {p.liveDays} live session{p.liveDays > 1 ? 's' : ''} per week</p>
                    </div>); })}</div>}
                  <ul className="space-y-2">{g.items.map((it) => { const d = 0.2 + n++ * 0.18; return (
                    <li key={it.label} className="guide-in flex items-center gap-3 rounded-xl border border-border p-2.5" style={{ animationDelay: `${d}s` }}>
                      <span className="guide-pop flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground" style={{ animationDelay: `${d + 0.35}s` }}><Check className="h-3.5 w-3.5" /></span>
                      <span className="min-w-0 flex-1 text-sm">{it.label}
                        <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-muted"><span className="guide-fill block h-full rounded-full bg-primary/60" style={{ animationDelay: `${d + 0.1}s` }} /></span></span>
                      {step < 4 && <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${it.req ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>{it.req ? 'Required' : 'Optional'}</span>}
                    </li>); })}</ul>
                </div>))}
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-border bg-card p-6 text-center sm:p-10">
          <h2 className="text-2xl font-bold sm:text-3xl">Ready to teach on Fivesom?</h2>
          <p className="mx-auto mt-2 max-w-xl text-muted-foreground">Prepare your ID, a short biography and, if you can, a teaching video. No payment is needed when you apply.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg"><Link to="/academy/become-instructor">Apply as Instructor <ArrowRight className="h-4 w-4" /></Link></Button>
            <Button asChild size="lg" variant="outline"><Link to="/pricing">Compare plans</Link></Button>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default InstructorGuide;
