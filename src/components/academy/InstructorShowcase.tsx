import { useEffect, useState } from 'react';
import { Briefcase, Award, BadgeCheck, GraduationCap, Plus, Trash2, X, Wrench, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { db, uploadPublicCourseMedia } from '@/lib/academy';
import { toast } from 'sonner';

type Item = Record<string, string>;
export type Showcase = { portfolio: Item[]; certifications: Item[]; experience: Item[]; education: Item[] };
type Key = keyof Showcase;
const EMPTY: Showcase = { portfolio: [], certifications: [], experience: [], education: [] };

const SECTIONS: { key: Key; title: string; desc: string; btn: string; icon: any; fields: [string, string][] }[] = [
  { key: 'portfolio', title: 'Showcase portfolio', desc: 'Add your best work so students see what you deliver.', btn: 'Add portfolio', icon: Briefcase, fields: [['title', 'Project title'], ['description', 'Short description'], ['link', 'Link (optional)']] },
  { key: 'certifications', title: 'List certifications', desc: 'Show your credentials to boost student confidence.', btn: 'Add certification', icon: Award, fields: [['name', 'Certificate name'], ['issuer', 'Issuing organization'], ['date', 'Date (e.g. 2024)']] },
  { key: 'experience', title: 'List experience', desc: 'Add your professional background and expertise.', btn: 'Add experience', icon: BadgeCheck, fields: [['role', 'Job title'], ['company', 'Organization'], ['dates', 'Dates (e.g. 2021 – Present)'], ['description', 'Description']] },
  { key: 'education', title: 'Include education', desc: 'Show your degrees and training.', btn: 'Add education', icon: GraduationCap, fields: [['school', 'Institution'], ['degree', 'Qualification'], ['field', 'Field of study'], ['dates', 'Dates']] },
];

export type Scope = 'instructor' | 'freelancer';
export function useShowcase(userId?: string, scope: Scope = 'instructor') {
  const [data, setData] = useState<Showcase>(EMPTY);
  const load = async () => {
    if (!userId) return;
    const { data: r } = await db.from('academy_instructor_profiles').select('*').eq('user_id', userId).maybeSingle();
    if (scope === 'freelancer') { const f = r?.freelancer_showcase ?? {}; setData({ ...EMPTY, ...f }); return; }
    setData(r ? { portfolio: r.portfolio ?? [], certifications: r.certifications ?? [], experience: r.experience ?? [], education: r.education ?? [] } : EMPTY);
  };
  useEffect(() => { load(); }, [userId, scope]);
  return { data, setData, load };
}

export function ShowcaseEditor({ userId, baseDone = 0, baseTotal = 0, scope = 'instructor', compact = false, tools, onEditTools }: { userId: string; baseDone?: number; baseTotal?: number; scope?: Scope; compact?: boolean; tools?: { name?: string; slug?: string }[]; onEditTools?: () => void }) {
  const { data, setData } = useShowcase(userId, scope);
  const [open, setOpen] = useState<Key | null>(null);
  const [form, setForm] = useState<Item>({});
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const save = async (next: Showcase) => {
    const { error } = await db.from('academy_instructor_profiles').upsert({ user_id: userId, ...(scope === 'freelancer' ? { freelancer_showcase: next } : next), updated_at: new Date().toISOString() });
    if (error) { toast.error('Could not save. Please try again.'); return false; }
    setData(next); return true;
  };
  const add = async (key: Key) => {
    const first = SECTIONS.find((s) => s.key === key)!.fields[0][0];
    if (!form[first]?.trim()) { toast.error('Please fill in the first field'); return; }
    setBusy(true);
    try {
      const item = { ...form };
      if (key === 'portfolio' && file) item.image = await uploadPublicCourseMedia(userId, file);
      if (await save({ ...data, [key]: [...data[key], item] })) { toast.success('Saved'); setOpen(null); setForm({}); setFile(null); }
    } catch { toast.error('Upload failed'); } finally { setBusy(false); }
  };
  const remove = (key: Key, i: number) => save({ ...data, [key]: data[key].filter((_, j) => j !== i) });
  const hasTools = tools !== undefined;
  const done = baseDone + SECTIONS.filter((s) => data[s.key].length > 0).length + (hasTools && tools.length > 0 ? 1 : 0);
  const total = baseTotal + SECTIONS.length + (hasTools ? 1 : 0);
  if (compact) return <div className="rounded-2xl border border-border bg-card p-5">
    <div className="flex items-center justify-between gap-3"><h3 className="text-lg font-bold">Profile strength</h3><p className="text-lg font-bold text-primary">{done}<span className="text-sm font-normal text-muted-foreground"> / {total}</span></p></div>
    <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${(done / total) * 100}%` }} /></div>
    <p className="mt-2 text-xs text-muted-foreground">Complete each section to stand out to buyers.</p>
    <div className="mt-4 space-y-2">{SECTIONS.map((s) => {
      const items = data[s.key]; const Icon = s.icon; const ok = items.length > 0;
      return <div key={s.key} className={`rounded-xl border p-3 transition-colors ${ok ? 'border-primary/40 bg-primary/5' : 'border-border'}`}>
        <div className="flex items-center gap-3">
          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${ok ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>{ok ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}</span>
          <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{s.title.replace(/^(List|Include|Showcase) /, '').replace(/^./, (c) => c.toUpperCase())}</p><p className="text-xs text-muted-foreground">{ok ? `${items.length} added` : 'Not added yet'}</p></div>
          <Button size="icon" variant="outline" className="h-8 w-8 shrink-0 rounded-full" aria-label={s.btn} onClick={() => { setOpen(open === s.key ? null : s.key); setForm({}); setFile(null); }}>{open === s.key ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}</Button>
        </div>
        {ok && <ul className="mt-2 space-y-1.5">{items.map((it, i) => <li key={i} className="flex items-center justify-between gap-2 rounded-lg bg-muted/50 px-2.5 py-1.5 text-xs">
          <span className="flex min-w-0 items-center gap-2">{it.image && <img src={it.image} alt="" className="h-7 w-7 rounded object-cover" />}<span className="truncate">{Object.values(it).filter((v) => v && !v.startsWith('http')).slice(0, 2).join(' · ')}</span></span>
          <button aria-label="Remove" onClick={() => remove(s.key, i)} className="text-muted-foreground hover:text-destructive"><Trash2 className="h-3.5 w-3.5" /></button></li>)}</ul>}
        {open === s.key && <div className="mt-3 grid gap-2">
          {s.fields.map(([k, label]) => k === 'description' ? <Textarea key={k} placeholder={label} value={form[k] ?? ''} onChange={(e) => setForm({ ...form, [k]: e.target.value })} /> : <Input key={k} placeholder={label} value={form[k] ?? ''} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />)}
          {s.key === 'portfolio' && <Input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />}
          <Button size="sm" disabled={busy} onClick={() => add(s.key)}>{busy ? 'Saving…' : 'Save'}</Button>
        </div>}
      </div>;
    })}
    {hasTools && <div className={`rounded-xl border p-3 transition-colors ${tools.length > 0 ? 'border-primary/40 bg-primary/5' : 'border-border'}`}>
      <div className="flex items-center gap-3">
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${tools.length > 0 ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>{tools.length > 0 ? <Check className="h-4 w-4" /> : <Wrench className="h-4 w-4" />}</span>
        <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">Software & Tools</p><p className="text-xs text-muted-foreground">{tools.length > 0 ? `${tools.length} added` : 'Not added yet'}</p></div>
        <Button size="icon" variant="outline" className="h-8 w-8 shrink-0 rounded-full" aria-label="Add software and tools" onClick={onEditTools}><Plus className="h-4 w-4" /></Button>
      </div>
      {tools.length > 0 && <div className="mt-2 flex flex-wrap gap-1.5">{tools.map((t, i) => <span key={i} className="rounded-full border border-border bg-background px-2 py-0.5 text-xs">{typeof t === 'string' ? t : t.name || t.slug}</span>)}</div>}
    </div>}
    </div>
  </div>;
  return <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
    <div className="flex items-start justify-between gap-4"><div><h3 className="text-xl font-bold">Profile strength</h3><p className="mt-1 text-sm text-muted-foreground">Build a stronger profile to stand out to students.</p></div>
      <p className="text-2xl font-bold">{done}<span className="text-sm font-normal text-muted-foreground"> / {total}</span></p></div>
    <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(done / total) * 100}%` }} /></div>
    <div className="mt-5 space-y-3">{SECTIONS.map((s) => {
      const items = data[s.key]; const Icon = s.icon;
      return <div key={s.key} className="rounded-xl border border-border p-4">
        <div className="flex items-center gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-muted"><Icon className="h-5 w-5" /></span>
          <div className="min-w-0 flex-1"><p className="flex items-center gap-2 font-semibold">{s.title}{items.length > 0 && <span className="rounded-full bg-primary/15 px-2 py-0.5 text-xs text-primary">{items.length} added</span>}</p><p className="text-sm text-muted-foreground">{s.desc}</p></div>
          <Button size="sm" variant="outline" className="shrink-0" onClick={() => { setOpen(open === s.key ? null : s.key); setForm({}); setFile(null); }}>{open === s.key ? <X className="h-4 w-4" /> : <><Plus className="mr-1 h-4 w-4 sm:hidden" /><span className="hidden sm:inline">{s.btn}</span></>}</Button>
        </div>
        {items.length > 0 && <ul className="mt-3 space-y-2 pl-0 sm:pl-15">{items.map((it, i) => <li key={i} className="flex items-center justify-between gap-2 rounded-lg bg-muted/50 px-3 py-2 text-sm">
          <span className="flex min-w-0 items-center gap-2">{it.image && <img src={it.image} alt="" className="h-8 w-8 rounded object-cover" />}<span className="truncate">{Object.values(it).filter((v) => v && !v.startsWith('http')).slice(0, 2).join(' · ')}</span></span>
          <button aria-label="Remove" onClick={() => remove(s.key, i)} className="text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button></li>)}</ul>}
        {open === s.key && <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {s.fields.map(([k, label]) => k === 'description' ? <Textarea key={k} className="sm:col-span-2" placeholder={label} value={form[k] ?? ''} onChange={(e) => setForm({ ...form, [k]: e.target.value })} /> : <Input key={k} placeholder={label} value={form[k] ?? ''} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />)}
          {s.key === 'portfolio' && <Input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />}
          <Button className="sm:col-span-2" disabled={busy} onClick={() => add(s.key)}>{busy ? 'Saving…' : 'Save'}</Button>
        </div>}
      </div>;
    })}</div>
  </div>;
}

export function ShowcaseDisplay({ userId, showStrength = false, scope = 'instructor', compact = false }: { userId: string; showStrength?: boolean; scope?: Scope; compact?: boolean }) {
  const { data } = useShowcase(userId, scope);
  const done = SECTIONS.filter((s) => data[s.key].length > 0).length;
  if (compact) return <div className="grid items-start gap-2 sm:grid-cols-2">{SECTIONS.filter((s) => data[s.key].length > 0).map((s) => <div key={s.key} className="min-w-0 rounded-xl border border-border bg-card/80 p-3">
    <h3 className="mb-2 flex items-center gap-2 text-xs font-bold"><s.icon className="h-4 w-4 shrink-0 text-primary" />{s.key === 'portfolio' ? 'Portfolio' : s.key === 'experience' ? 'Professional Experience' : s.key === 'education' ? 'Education' : 'Certifications'}</h3>
    <ul className="space-y-2">{data[s.key].map((it, i) => <li key={i} className="flex items-start gap-2 border-t border-border/60 pt-2">
      {it.image && <img src={it.image} alt={it.title || ''} className="h-10 w-10 shrink-0 rounded-md object-cover" />}
      <div className="min-w-0 text-xs"><p className="font-semibold leading-snug">{it.title || it.name || it.role || it.school}</p>
        <p className="mt-0.5 text-muted-foreground">{[it.issuer, it.date, it.company, it.dates, it.degree, it.field].filter(Boolean).join(' · ')}</p>
        {it.description && <details className="mt-1 text-muted-foreground"><summary className="cursor-pointer text-primary">Details</summary><p className="mt-1 whitespace-pre-wrap leading-relaxed">{it.description}</p></details>}
        {it.link && <a href={it.link} target="_blank" rel="noreferrer" className="mt-1 inline-block text-primary underline">View project</a>}
      </div>
    </li>)}</ul>
  </div>)}</div>;
  const card = 'rounded-2xl border border-border bg-card p-5';
  const list = (key: Key, title: string, Icon: any, render: (it: Item) => [string, string, string]) => data[key].length > 0 && <div className={card}>
    <h3 className="mb-3 flex items-center gap-2 font-bold"><Icon className="h-5 w-5 text-primary" />{title}</h3>
    <ul className="space-y-3">{data[key].map((it, i) => { const [a, b, c] = render(it); return <li key={i} className="border-l-2 border-primary/40 pl-3"><p className="font-semibold">{a}</p>{b && <p className="text-sm text-muted-foreground">{b}</p>}{c && <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">{c}</p>}</li>; })}</ul></div>;
  return <div className="space-y-4">
    {showStrength && <div className={card}><div className="flex items-center justify-between gap-4"><h3 className="text-lg font-bold">Profile strength</h3><p className="text-xl font-bold">{Math.round((done / SECTIONS.length) * 100)}%</p></div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${(done / SECTIONS.length) * 100}%` }} /></div>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">{SECTIONS.map((x) => { const ok = data[x.key].length > 0; return <div key={x.key} className={`flex items-center gap-2 rounded-xl border p-3 text-sm ${ok ? 'border-primary/40 bg-primary/5' : 'border-border text-muted-foreground'}`}><x.icon className={`h-4 w-4 ${ok ? 'text-primary' : ''}`} /><span className="flex-1">{x.title.replace(/^(List|Include) /, '').replace(/^./, (c) => c.toUpperCase())}</span><span className="text-xs">{ok ? `${data[x.key].length} added` : 'Not added'}</span></div>; })}</div></div>}
    {data.portfolio.length > 0 && <div className={card}><h3 className="mb-3 flex items-center gap-2 font-bold"><Briefcase className="h-5 w-5 text-primary" />Portfolio</h3>
      <div className="grid gap-3 sm:grid-cols-2">{data.portfolio.map((p, i) => <div key={i} className="overflow-hidden rounded-xl border border-border">
        {p.image && <img src={p.image} alt={p.title} className="aspect-video w-full object-cover" />}
        <div className="p-3"><p className="font-semibold">{p.title}</p>{p.description && <p className="text-sm text-muted-foreground">{p.description}</p>}{p.link && <a href={p.link} target="_blank" rel="noreferrer" className="text-sm text-primary underline">View project</a>}</div></div>)}</div></div>}
    {list('certifications', 'Certifications', Award, (c) => [c.name, [c.issuer, c.date].filter(Boolean).join(' · '), ''])}
    {list('experience', 'Professional Experience', BadgeCheck, (e) => [e.role, [e.company, e.dates].filter(Boolean).join(' · '), e.description])}
    {list('education', 'Education', GraduationCap, (e) => [e.school, [e.degree, e.field, e.dates].filter(Boolean).join(' · '), ''])}
  </div>;
}
