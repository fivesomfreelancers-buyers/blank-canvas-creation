import { useState } from 'react';
import { Briefcase, CalendarDays, Clock, DollarSign, FileCheck, Globe, ChevronDown } from 'lucide-react';
import { Job, budgetLabel, jobLabel, signedJobFile } from '@/lib/jobs';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
function CompactText({ heading, text }: { heading: string; text: string }) {
  const [expanded, setExpanded] = useState(false);
  const long = text.length > 260 || text.split('\n').length > 4;
  return <section className="min-w-0 rounded-2xl border border-border bg-card p-4 sm:p-5">
    <h2 className="mb-3 flex items-center gap-2 text-base font-semibold"><FileCheck size={17} className="shrink-0 text-primary" />{heading}</h2>
    <p className={`whitespace-pre-line break-words text-sm leading-6 text-muted-foreground ${long && !expanded ? 'line-clamp-4' : ''}`}>{text}</p>
    {long && <Button variant="ghost" size="sm" aria-expanded={expanded} onClick={() => setExpanded(!expanded)} className="mt-2 h-8 px-2 text-primary">{expanded ? 'Show less' : `Read more · ${heading}`}<ChevronDown size={14} className={expanded ? 'rotate-180' : ''} /></Button>}
  </section>;
}
export default function JobInformation({ job, compact = false }: { job: Job; compact?: boolean }) {
  if (compact) return <div className="min-w-0 space-y-4">
    <header className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <span className="mb-3 flex items-center gap-2 text-xs font-bold text-primary"><Briefcase size={15} />JOBS · {jobLabel(job.category)}</span>
      <h1 className="font-heading text-2xl font-bold leading-tight sm:text-3xl">{job.title}</h1>
      <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-border pt-4 sm:grid-cols-4">
        {[[DollarSign, 'Budget', budgetLabel(job)], [Clock, 'Work duration', job.duration], [Globe, 'Languages', job.languages.join(', ')], [CalendarDays, 'Apply before', job.application_deadline ? new Date(job.application_deadline).toLocaleDateString() : '—']].map(([Icon, label, value]) => { const Symbol = Icon as typeof Clock; return <div key={String(label)} className="min-w-0"><dt className="mb-1 flex items-center gap-1.5 text-xs text-muted-foreground"><Symbol size={14} className="shrink-0 text-primary" />{String(label)}</dt><dd className="text-sm font-semibold">{String(value)}</dd></div>; })}
      </dl>
    </header>
    <CompactText heading="Job Description" text={job.description} />
    <div className="grid items-start gap-4 sm:grid-cols-2">
      <div className="space-y-4">{job.requirements && <CompactText heading="Requirements" text={job.requirements} />}{job.additional_requirements && <CompactText heading="Additional Requirements" text={job.additional_requirements} />}</div>
      <div className="space-y-4">{job.deliverables && <CompactText heading="Expected Deliverables" text={job.deliverables} />}{job.milestones && <CompactText heading="Payment Milestones" text={job.milestones} />}</div>
    </div>
    <section className="rounded-2xl border border-border bg-card p-4 sm:p-5"><h2 className="mb-3 text-base font-semibold">Skills & work preferences</h2>
      <div className="mb-4 flex flex-wrap gap-2">{job.skills.map(s => <span key={s} className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">{s}</span>)}</div>
      <dl className="grid grid-cols-2 gap-x-5 gap-y-3 border-t border-border pt-4 text-sm">{[['Experience Level', jobLabel(job.experience)], ['Work Location', jobLabel(job.work_location)], ['Freelancers Needed', job.freelancer_count], ['Project Type', jobLabel(job.project_type)], ['Payment Type', jobLabel(job.payment_type)], ['Expected Start', job.start_date], ['Expected Delivery', job.delivery_date]].filter(([, v]) => v).map(([k, v]) => <div key={k}><dt className="text-xs text-muted-foreground">{k}</dt><dd className="mt-1 font-medium">{v}</dd></div>)}</dl>
    </section>
    {Array.isArray(job.attachments) && job.attachments.length > 0 && <section className="rounded-2xl border border-border bg-card p-4 sm:p-5"><h2 className="mb-3 text-base font-semibold">Reference Attachments</h2><div className="flex flex-wrap gap-2">{(job.attachments as { name: string; path: string }[]).map(a => <Button key={a.path} variant="outline" size="sm" onClick={async () => { try { window.open(await signedJobFile(a.path), '_blank', 'noopener,noreferrer'); } catch (e) { toast.error(e instanceof Error ? e.message : 'Sign in to view attachments.'); } }}><FileCheck size={15} />{a.name}</Button>)}</div></section>}
  </div>;
  const details = [[DollarSign, 'Budget', budgetLabel(job)], [Clock, 'Work duration', job.duration], [Globe, 'Languages', job.languages.join(', ')], [CalendarDays, 'Apply before', job.application_deadline ? new Date(job.application_deadline).toLocaleDateString() : '—']] as const;
  return <div className="min-w-0"><span className="mb-4 flex items-center gap-2 text-xs font-bold text-primary"><Briefcase size={16} />JOBS · {jobLabel(job.category)}</span><h1 className="font-heading text-3xl font-bold leading-tight text-foreground sm:text-4xl">{job.title}</h1><div className="my-7 grid grid-cols-2 gap-5 border-y border-border py-5 lg:grid-cols-4">{details.map(([Icon, label, value]) => <div key={label} className="min-w-0"><Icon className="mb-2 h-5 w-5 text-primary" /><strong className="block text-sm text-foreground">{value}</strong><span className="text-xs text-muted-foreground">{label}</span></div>)}</div>
    <div className="space-y-7">{[['Job Description', job.description], ['Requirements', job.requirements], ['Expected Deliverables', job.deliverables], ['Additional Requirements', job.additional_requirements], ['Payment Milestones', job.milestones]].filter(([, text]) => text).map(([heading, text]) => <section key={heading}><h2 className="mb-3 flex items-center gap-2 font-heading text-lg font-semibold text-foreground"><FileCheck size={19} className="text-primary" />{heading}</h2><p className="whitespace-pre-wrap text-sm leading-7 text-muted-foreground">{text}</p></section>)}<section><h2 className="mb-3 text-lg font-semibold">Skills Required</h2><div className="flex flex-wrap gap-2">{job.skills.map(s => <span key={s} className="rounded-md bg-secondary px-3 py-1.5 text-sm text-secondary-foreground">{s}</span>)}</div></section><dl className="grid grid-cols-1 gap-4 border-y border-border py-5 text-sm sm:grid-cols-2">{[['Experience Level', jobLabel(job.experience)], ['Work Location', jobLabel(job.work_location)], ['Freelancers Needed', job.freelancer_count], ['Project Type', jobLabel(job.project_type)], ['Payment Type', jobLabel(job.payment_type)], ['Expected Start', job.start_date], ['Expected Delivery', job.delivery_date]].filter(([, v]) => v).map(([k, v]) => <div key={k}><dt className="text-muted-foreground">{k}</dt><dd className="mt-1 font-medium text-foreground">{v}</dd></div>)}</dl>{Array.isArray(job.attachments) && job.attachments.length > 0 && <section><h2 className="mb-3 font-semibold">Reference Attachments</h2><div className="flex flex-wrap gap-2">{(job.attachments as { name: string; path: string }[]).map(a => <Button key={a.path} variant="outline" onClick={async () => { try { window.open(await signedJobFile(a.path), '_blank', 'noopener,noreferrer'); } catch (e) { toast.error(e instanceof Error ? e.message : 'Sign in to view attachments.'); } }}><FileCheck size={16} />{a.name}</Button>)}</div></section>}</div>
  </div>;
}