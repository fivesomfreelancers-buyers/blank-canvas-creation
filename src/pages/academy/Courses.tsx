import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { PlayCircle, Search } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import SEO from '@/components/SEO';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { db } from '@/lib/academy';

type Course = { id: string; title: string; thumbnail_url: string | null; price: number | string; level: string | null; language: string | null; category: string | null };
const PRICE = ['All', 'Free', 'Paid'] as const;

export default function Courses() {
  const [q, setQ] = useState(''); const [cat, setCat] = useState('All'); const [price, setPrice] = useState<(typeof PRICE)[number]>('All');
  const { data = [], isLoading, error } = useQuery({ queryKey: ['academy-courses-public'], queryFn: async () => {
    const { data, error } = await db.from('academy_courses').select('id,title,thumbnail_url,price,level,language,category').eq('status', 'published').order('created_at', { ascending: false });
    if (error) throw error; return (data ?? []) as Course[];
  } });
  const cats = useMemo(() => ['All', ...Array.from(new Set(data.map((c) => c.category).filter(Boolean) as string[]))], [data]);
  const list = data.filter((c) => (cat === 'All' || c.category === cat) && (price === 'All' || (price === 'Free' ? Number(c.price) === 0 : Number(c.price) > 0)) && (!q || `${c.title} ${c.category}`.toLowerCase().includes(q.toLowerCase())));
  return <div className="min-h-screen bg-background">
    <SEO title="Courses — Fivesom Academy" description="Browse free and paid courses from approved Fivesom instructors." canonical="/courses" />
    <Navbar />
    <main className="mx-auto max-w-7xl space-y-6 px-4 pb-8 pt-24 sm:px-6 lg:px-8">
      <header className="space-y-2"><h1 className="text-3xl font-bold sm:text-4xl">Explore courses</h1><p className="text-muted-foreground">Learn from approved Fivesom instructors. Free courses can be watched right away.</p></header>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search courses" className="pl-9" aria-label="Search courses" /></div>
        <div className="flex gap-2">{PRICE.map((p) => <Button key={p} size="sm" variant={price === p ? 'default' : 'outline'} onClick={() => setPrice(p)}>{p}</Button>)}</div>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">{cats.map((c) => <Button key={c} size="sm" variant={cat === c ? 'default' : 'outline'} className="shrink-0" onClick={() => setCat(c)}>{c}</Button>)}</div>
      {isLoading ? <p className="text-muted-foreground">Loading courses…</p> : error ? <p role="alert" className="text-destructive">Courses could not be loaded.</p> : list.length === 0 ? <p className="rounded-xl border border-border p-10 text-center text-muted-foreground">No courses match your search.</p> :
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">{list.map((c) => <Link key={c.id} to={`/academy/course/${c.id}`} className="group overflow-hidden rounded-xl border border-border bg-card transition hover:-translate-y-0.5 hover:shadow-lg">
          {c.thumbnail_url ? <img src={c.thumbnail_url} alt="" loading="lazy" className="aspect-video w-full object-cover" /> : <div className="flex aspect-video items-center justify-center bg-muted"><PlayCircle className="h-8 w-8 text-muted-foreground" /></div>}
          <div className="space-y-1 p-3"><p className="line-clamp-2 font-semibold">{c.title}</p><p className="text-xs text-muted-foreground">{[c.category, c.level, c.language].filter(Boolean).join(' · ')}</p><p className="font-bold text-primary">{Number(c.price) === 0 ? 'Free' : `$${Number(c.price).toFixed(2)}`}</p></div>
        </Link>)}</div>}
    </main>
    <Footer />
  </div>;
}
