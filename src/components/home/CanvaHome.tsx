import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Sparkles, Code2, Palette, PenLine, Video, Megaphone, ArrowRight, ShieldCheck, Briefcase, GraduationCap, Globe2, Star } from 'lucide-react';
import type { SearchGigResult } from '@/hooks/useGigSearch';

const TABS = [
  { label: 'AI Services', q: 'AI', icon: Sparkles },
  { label: 'Development', q: 'website', icon: Code2 },
  { label: 'Design', q: 'design', icon: Palette },
  { label: 'Writing', q: 'writing', icon: PenLine },
  { label: 'Video', q: 'video', icon: Video },
  { label: 'Marketing', q: 'marketing', icon: Megaphone },
];

const TOOLS = [
  { t: 'Get a professional website built for your business', cta: 'Explore web development', q: 'website', c: 'cv-grad-magenta', wide: true },
  { t: 'Logos and brand identity that stand out', cta: 'Explore logo design', q: 'logo', c: 'cv-grad-sunset' },
  { t: 'Writing, translation and books in many languages', cta: 'Explore writing', q: 'writing', c: 'cv-grad-blush', dark: true },
  { t: 'Videos, editing and AI content that grow your audience', cta: 'Explore video', q: 'video', c: 'cv-grad-ocean', wide: true },
];

const ECO = [
  { t: 'Post a job and get proposals from skilled freelancers', cta: 'Explore Jobs', to: '/jobs', c: 'cv-grad-teal', icon: Briefcase, wide: true },
  { t: 'Learn new skills in Fivesom Academy', cta: 'Visit Academy', to: '/academy', c: 'cv-grad-indigo', icon: GraduationCap },
  { t: 'Pay safely — funds stay in escrow until you approve', cta: 'Start hiring', to: '/explore', c: 'cv-grad-green', icon: ShieldCheck },
  { t: 'African talent, Somali roots, working with clients worldwide', cta: 'Join Fivesom', to: '/register', c: 'cv-grad-coral', icon: Globe2, wide: true },
];

const gigHref = (g: SearchGigResult) => `/gig/${g.slug || g.id}`;

export default function CanvaHome({ gigs }: { gigs: SearchGigResult[] }) {
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [tab, setTab] = useState(0);
  const go = (s: string) => nav(`/explore?q=${encodeURIComponent(s)}`);
  const withImg = gigs.filter(g => g.image);
  const tabGigs = withImg.filter(g => `${g.title} ${g.category} ${g.tags.join(' ')}`.toLowerCase().includes(TABS[tab].q.toLowerCase())).slice(0, 4);
  const showcase = withImg.slice(0, 10);

  return (
    <div className="cv-home bg-background text-foreground">
      {/* Hero */}
      <section className="cv-hero px-4 pb-14 pt-16 text-center sm:pt-24">
        <h1 className="mx-auto max-w-4xl text-4xl font-semibold tracking-tight sm:text-6xl">What will you <span className="cv-text-grad">get done</span> today?</h1>
        <p className="mx-auto mt-4 max-w-2xl text-base text-muted-foreground sm:text-lg">Hire trusted African freelancers for design, websites, writing, video and AI — with safe escrow payments.</p>
        <form onSubmit={e => { e.preventDefault(); go(q); }} className="mx-auto mt-8 flex max-w-2xl items-center gap-2 rounded-full border bg-card p-2 shadow-lg">
          <Search className="ml-3 h-5 w-5 shrink-0 text-muted-foreground" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search for any service…" aria-label="Search services" className="min-w-0 flex-1 bg-transparent px-1 text-sm outline-none sm:text-base" />
          <button className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90">Search</button>
        </form>
        <div className="mx-auto mt-8 flex max-w-4xl gap-2 overflow-x-auto pb-2 sm:flex-wrap sm:justify-center">
          {TABS.map((t, i) => (
            <button key={t.label} onClick={() => setTab(i)} className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition ${i === tab ? 'bg-primary text-primary-foreground shadow-md' : 'bg-card text-foreground shadow-sm hover:bg-muted'}`}>
              <t.icon className="h-4 w-4" />{t.label}
            </button>
          ))}
        </div>
        {tabGigs.length > 0 && (
          <div className="mx-auto mt-8 grid max-w-6xl grid-cols-2 gap-3 text-left sm:grid-cols-4 sm:gap-4">
            {tabGigs.map(g => (
              <Link key={g.id} to={gigHref(g)} className="group overflow-hidden rounded-2xl bg-card shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                <img src={g.image} alt={g.title} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                <div className="p-3"><p className="line-clamp-2 text-sm font-medium">{g.title}</p><p className="mt-1 text-xs text-muted-foreground">From ${g.price}</p></div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Tools bento */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <h2 className="text-center text-3xl font-semibold tracking-tight sm:text-5xl">Services to power your best work</h2>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {TOOLS.map(c => (
            <button key={c.t} onClick={() => go(c.q)} className={`${c.c} ${c.wide ? 'md:col-span-2' : ''} group flex min-h-[260px] flex-col items-start rounded-3xl p-7 text-left transition hover:-translate-y-1 hover:shadow-xl sm:min-h-[320px] ${c.dark ? 'text-foreground' : 'text-primary-foreground'}`}>
              <h3 className="max-w-md text-2xl font-semibold leading-tight sm:text-3xl">{c.t}</h3>
              <span className="mt-5 rounded-lg bg-card px-4 py-2 text-sm font-semibold text-foreground shadow">{c.cta}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Showcase */}
      {showcase.length > 0 && (
        <section className="py-14">
          <h2 className="px-4 text-center text-3xl font-semibold tracking-tight sm:text-5xl">Work for absolutely anything</h2>
          <div className="mt-5 flex justify-center gap-3">
            <Link to="/register" className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Join for free</Link>
            <Link to="/explore" className="rounded-lg border bg-card px-4 py-2 text-sm font-semibold">Browse all services</Link>
          </div>
          <div className="mt-10 flex snap-x gap-4 overflow-x-auto px-4 pb-4 sm:px-8">
            {showcase.map((g, i) => (
              <Link key={g.id} to={gigHref(g)} className={`group relative shrink-0 snap-start overflow-hidden rounded-2xl shadow-sm ${i % 3 === 0 ? 'w-72 sm:w-96' : 'w-56 sm:w-64'}`}>
                <img src={g.image} alt={g.title} loading="lazy" className="h-64 w-full object-cover transition duration-500 group-hover:scale-105 sm:h-80" />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-foreground/80 to-transparent p-4 text-background">
                  <p className="line-clamp-2 text-sm font-semibold">{g.title}</p>
                  <p className="mt-1 flex items-center gap-1 text-xs opacity-90">{g.reviews > 0 && <><Star className="h-3 w-3 fill-current" />{g.rating.toFixed(1)} · </>}{g.freelancer}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Ecosystem bento */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <h2 className="text-center text-3xl font-semibold tracking-tight sm:text-5xl">Unlock the Fivesom ecosystem</h2>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {ECO.map(c => (
            <Link key={c.t} to={c.to} className={`${c.c} ${c.wide ? 'md:col-span-2' : ''} group relative flex min-h-[260px] flex-col items-start overflow-hidden rounded-3xl p-7 text-primary-foreground transition hover:-translate-y-1 hover:shadow-xl sm:min-h-[320px]`}>
              <h3 className="max-w-md text-2xl font-semibold leading-tight sm:text-3xl">{c.t}</h3>
              <span className="mt-5 inline-flex items-center gap-1 rounded-lg bg-card px-4 py-2 text-sm font-semibold text-foreground shadow">{c.cta}<ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
              <c.icon className="absolute -bottom-6 -right-6 h-40 w-40 opacity-20 transition duration-500 group-hover:scale-110" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
