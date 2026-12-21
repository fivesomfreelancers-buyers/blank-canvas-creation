import { useEffect, useState } from 'react';

const TYPED_SKILLS = ['logo design', 'website development', 'video editing', 'AI services', 'content writing', 'translation', 'social media marketing', 'voice over', 'data entry', 'mobile app development', 'SEO', 'graphic design'];

function useTypedSkill() {
  const [text, setText] = useState('');
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setText(TYPED_SKILLS[0]); return; }
    let i = 0, n = 0, del = false, t: number;
    const tick = () => {
      const w = TYPED_SKILLS[i];
      n += del ? -1 : 1;
      setText(w.slice(0, n));
      let d = del ? 40 : 85;
      if (!del && n === w.length) { del = true; d = 1400; }
      else if (del && n === 0) { del = false; i = (i + 1) % TYPED_SKILLS.length; d = 300; }
      t = window.setTimeout(tick, d);
    };
    t = window.setTimeout(tick, 400);
    return () => window.clearTimeout(t);
  }, []);
  return text;
}
import { Link, useNavigate } from 'react-router-dom';
import { Search, Sparkles, Code2, Palette, PenLine, Video, Megaphone, ArrowRight, ShieldCheck, Briefcase, GraduationCap, Globe2, Star, ChevronLeft, ChevronRight, Database, Mic2 } from 'lucide-react';
import type { SearchGigResult } from '@/hooks/useGigSearch';
import { useTopFreelancers, RatingStars } from './FeaturedFreelancers';
import { gigsForHomeWorkGroup, HOME_WORK_GROUPS } from '@/lib/homeWorkDiscovery';
import { dailyPick } from '@/lib/dailyRotation';
import { useDayNumber } from '@/hooks/useDayNumber';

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

const WORK_ICONS = [Sparkles, Video, Code2, Palette, PenLine, Database, Mic2];
const gigHref = (g: SearchGigResult) => `/gig/${g.slug || g.id}`;

export default function CanvaHome({ gigs }: { gigs: SearchGigResult[] }) {
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const typed = useTypedSkill();
  const [tab, setTab] = useState(0);
  const [workGroupIndex, setWorkGroupIndex] = useState(0);
  const top = useTopFreelancers(gigs);
  const SLICES = [[0, 3], [3, 5], [5, 7], [7, 10]];
  const go = (s: string) => nav(`/explore?q=${encodeURIComponent(s)}`);
  const day = useDayNumber();
  const withImg = gigs.filter(g => g.image);
  const tabGigs = withImg.filter(g => `${g.title} ${g.category} ${g.tags.join(' ')}`.toLowerCase().includes(TABS[tab].q.toLowerCase()));
  // A different set of gigs every day, in the hero and in the category grid below.
  const todayTabGigs = dailyPick(tabGigs, 4, day);
  // When a hero tab (e.g. Marketing) has no matching gigs yet, still show real gigs instead of an empty area.
  const heroGigs = todayTabGigs.length > 0 ? todayTabGigs : dailyPick(withImg, 4, day);
  const activeGroup = HOME_WORK_GROUPS[workGroupIndex];
  const workGigs = dailyPick(gigsForHomeWorkGroup(withImg, activeGroup.id), 13, day);
  const WORK_SHAPES = [[0, 4], [4, 8], [8, 10], [10, 13]];
  const SHAPE_STYLE = [
    { c: 'cv-grad-magenta', t: 'Find the perfect gig for your next project', cta: 'Explore all gigs' },
    { c: 'cv-grad-sunset', t: 'Popular services buyers love', cta: 'See popular' },
    { c: 'cv-grad-teal', t: 'Top picks for you', cta: 'View more' },
    { c: 'cv-grad-indigo', t: 'Hire skilled African talent today', cta: 'Start hiring' },
  ];
  const moveWorkGroup = (direction: number) => {
    setWorkGroupIndex((current) => (current + direction + HOME_WORK_GROUPS.length) % HOME_WORK_GROUPS.length);
  };

  return (
    <div className="cv-home bg-background text-foreground">
      <section className="cv-hero px-4 pb-20 pt-20 text-center sm:pt-32">
        <h1 className="mx-auto max-w-5xl text-5xl font-semibold leading-[1.05] tracking-tight text-primary-foreground sm:text-7xl lg:text-8xl">What will you get done today?</h1>
        <p className="mx-auto mt-6 max-w-2xl text-base text-primary-foreground/90 sm:text-xl">Hire trusted African freelancers for design, websites, writing, video and AI — with safe escrow payments.</p>
        <form onSubmit={e => { e.preventDefault(); go(q); }} className="mx-auto mt-10 flex max-w-3xl items-center gap-2 rounded-full bg-card p-2 shadow-2xl sm:p-3">
          <Search className="ml-3 h-6 w-6 shrink-0 text-muted-foreground" />
          <div className="relative min-w-0 flex-1 text-left">
            <input value={q} onChange={e => setQ(e.target.value)} aria-label="Search services" className="w-full bg-transparent px-1 py-2 text-base text-foreground outline-none sm:text-lg" />
            {!q && <span aria-hidden className="pointer-events-none absolute inset-y-0 left-1 flex items-center truncate text-base text-muted-foreground sm:text-lg">Search for “{typed}<span className="cv-caret">|</span>”</span>}
          </div>
          <button className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 sm:px-8 sm:text-base">Search</button>
        </form>
        <div className="mx-auto mt-8 flex max-w-4xl gap-2 overflow-x-auto pb-2 sm:flex-wrap sm:justify-center">
          {TABS.map((t, i) => (
            <button key={t.label} onClick={() => setTab(i)} className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition ${i === tab ? 'bg-primary text-primary-foreground shadow-md' : 'bg-card text-foreground shadow-sm hover:bg-muted'}`}>
              <t.icon className="h-4 w-4" />{t.label}
            </button>
          ))}
        </div>
        {heroGigs.length > 0 && (
          <div className="mx-auto mt-8 grid max-w-6xl grid-cols-2 gap-3 text-left sm:grid-cols-4 sm:gap-4">
            {heroGigs.map(g => (
              <Link key={g.id} to={gigHref(g)} className="group overflow-hidden rounded-2xl bg-card shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                <img src={g.image} alt={g.title} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                <div className="p-3"><p className="line-clamp-2 text-sm font-medium">{g.title}</p><p className="mt-1 text-xs text-muted-foreground">From ${g.price}</p></div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14">
        <h2 className="text-center text-3xl font-semibold tracking-tight sm:text-5xl">Services to power your best work</h2>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {TOOLS.map((c, ci) => {
            const people = top.slice(SLICES[ci][0], SLICES[ci][1]);
            return (
            <div key={c.t} className={`${c.c} ${c.wide ? 'md:col-span-2' : ''} flex min-h-[260px] flex-col items-start rounded-3xl p-6 text-left transition hover:shadow-xl sm:min-h-[320px] sm:p-7 ${c.dark ? 'text-foreground' : 'text-primary-foreground'}`}>
              <h3 className="max-w-md text-2xl font-semibold leading-tight sm:text-3xl">{c.t}</h3>
              <button type="button" onClick={() => go(c.q)} className="mt-4 rounded-lg bg-card px-4 py-2 text-sm font-semibold text-foreground shadow transition hover:-translate-y-0.5">{c.cta}</button>
              {people.length > 0 && (
                <ol className={`mt-6 grid w-full gap-3 ${c.wide ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-2'}`}>
                  {people.map((f, i) => {
                    const rank = SLICES[ci][0] + i + 1;
                    return (
                      <li key={f.id} className="min-w-0">
                        <Link to={f.username ? `/freelancer/${f.username}` : `/profile/${f.id}`} aria-label={`Rank ${rank}: ${f.name}, score ${f.score}`} className="flex h-full flex-col items-center rounded-2xl bg-card/95 p-3 text-center text-foreground shadow-lg backdrop-blur transition hover:-translate-y-1">
                          <span className="self-start text-xs font-bold text-primary">#{rank}</span>
                          <span className="mt-1 flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-primary/15 text-lg font-bold text-primary ring-2 ring-primary/30">
                            {f.avatar ? <img src={f.avatar} alt={`${f.name} profile`} loading="lazy" className="h-full w-full object-cover" /> : f.name.charAt(0).toUpperCase()}
                          </span>
                          <span className="mt-2 w-full truncate text-sm font-semibold">{f.name}</span>
                          <span className="w-full truncate text-xs text-muted-foreground">{f.skill}</span>
                          <span className="mt-1 text-[11px]"><RatingStars rating={f.rating} /></span>
                          <span className="mt-1 text-xs text-muted-foreground"><strong className="text-base text-primary">{f.score.toFixed(0)}</strong> score</span>
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
            );
          })}
        </div>
      </section>

      <section className="home-work-section px-4 py-14 sm:py-20" aria-labelledby="home-work-heading">
        <div className="mx-auto max-w-7xl">
          <h2 id="home-work-heading" className="text-center text-3xl font-semibold tracking-tight sm:text-5xl">Work for absolutely anything</h2>
          <p className="mx-auto mt-4 max-w-2xl text-center text-muted-foreground">Choose a skill to discover real Fivesom gigs in that category.</p>

          <div className="home-work-tabs mx-auto mt-8" role="tablist" aria-label="Service categories">
            {HOME_WORK_GROUPS.map((group, index) => {
              const Icon = WORK_ICONS[index];
              const selected = index === workGroupIndex;
              return (
                <button
                  key={group.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setWorkGroupIndex(index)}
                  className={`home-work-tab ${selected ? 'is-active' : ''}`}
                >
                  <Icon aria-hidden="true" />{group.label}
                </button>
              );
            })}
          </div>

          <div className="home-work-stage mt-8">
            <button type="button" className="home-work-arrow" onClick={() => moveWorkGroup(-1)} aria-label="Previous service category"><ChevronLeft aria-hidden="true" /></button>
            <div className="min-w-0 flex-1" role="tabpanel" aria-live="polite" aria-label={activeGroup.label}>
              {workGigs.length > 0 ? (
                <div className="home-work-grid">
                  {WORK_SHAPES.map(([from, to], si) => {
                    const items = workGigs.slice(from, to);
                    if (!items.length) return null;
                    return (
                      <div key={si} className={`home-work-shape home-work-shape-${si + 1} ${SHAPE_STYLE[si].c}`}>
                        <div className="home-work-shape-head">
                          <h3>{SHAPE_STYLE[si].t}</h3>
                          <Link to={activeGroup.id === 'all' ? '/explore' : `/explore?q=${encodeURIComponent(activeGroup.label)}`} className="home-work-shape-cta">{SHAPE_STYLE[si].cta}<ArrowRight aria-hidden="true" /></Link>
                        </div>
                        {items.map((gig) => (
                          <Link key={gig.id} to={gigHref(gig)} className="home-work-mini">
                            <img src={gig.image} alt={gig.title} loading="lazy" />
                            <span className="home-work-mini-body">
                              <span className="home-work-mini-title">{gig.title}</span>
                              <span className="home-work-mini-meta">
                                <span>From ${gig.price}</span>
                                {gig.reviews > 0 && <span className="inline-flex items-center gap-1"><Star className="h-3 w-3 fill-current" aria-hidden="true" />{gig.rating.toFixed(1)}</span>}
                              </span>
                            </span>
                          </Link>
                        ))}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="home-work-empty">
                  <Sparkles aria-hidden="true" />
                  <h3>No published gigs with images in {activeGroup.label} yet</h3>
                  <p>Try another category or browse every available service.</p>
                  <Link to="/explore">Browse all services <ArrowRight aria-hidden="true" /></Link>
                </div>
              )}
            </div>
            <button type="button" className="home-work-arrow" onClick={() => moveWorkGroup(1)} aria-label="Next service category"><ChevronRight aria-hidden="true" /></button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14">
        <h2 className="text-center text-3xl font-semibold tracking-tight sm:text-5xl">Unlock the Fivesom ecosystem</h2>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {ECO.map(c => (
            <Link key={c.t} to={c.to} className={`${c.c} ${c.wide ? 'md:col-span-2' : ''} group relative flex min-h-[260px] flex-col items-start overflow-hidden rounded-3xl p-7 transition hover:-translate-y-1 hover:shadow-xl sm:min-h-[320px] text-primary-foreground`}>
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
