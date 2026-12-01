import { useMemo, useState } from 'react';
import { CheckCircle2, Clock, Hourglass, RotateCcw, Search } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { DeadlineCountdown } from '@/components/orders/DeadlineCountdown';

export type BoardOrder = {
  id: string;
  title: string;
  person: string;
  avatar?: string | null;
  amount: number;
  status: string;
  created_at: string;
  delivery_deadline?: string | null;
  overdue_at?: string | null;
};

type Group = 'active' | 'waiting' | 'completed' | 'returned';

const GROUPS: Record<Group, { label: string; hint: string; icon: typeof Clock; dot: string; pill: string }> = {
  active: { label: 'In progress', hint: 'Not finished yet', icon: Clock, dot: 'bg-blue-500', pill: 'bg-blue-500/15 text-blue-600 dark:text-blue-400' },
  waiting: { label: 'Waiting', hint: 'Delivered, awaiting review', icon: Hourglass, dot: 'bg-amber-500', pill: 'bg-amber-500/15 text-amber-600 dark:text-amber-400' },
  completed: { label: 'Completed', hint: 'Finished orders', icon: CheckCircle2, dot: 'bg-emerald-500', pill: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' },
  returned: { label: 'Returned', hint: 'Cancelled or disputed', icon: RotateCcw, dot: 'bg-red-500', pill: 'bg-red-500/15 text-red-600 dark:text-red-400' },
};

export const groupOf = (status: string): Group =>
  status === 'delivered' ? 'waiting'
  : status === 'completed' ? 'completed'
  : status === 'cancelled' || status === 'disputed' ? 'returned'
  : 'active';

const statusLabel = (s: string) => s.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

export function OrdersBoard({ title, subtitle, orders, viewer, personLabel, onOpen }: {
  title: string; subtitle: string; orders: BoardOrder[]; viewer: 'buyer' | 'freelancer'; personLabel: string; onOpen: (id: string) => void;
}) {
  const [filter, setFilter] = useState<Group | 'all'>('all');
  const [q, setQ] = useState('');
  const counts = useMemo(() => {
    const c: Record<Group, number> = { active: 0, waiting: 0, completed: 0, returned: 0 };
    orders.forEach((o) => { c[groupOf(o.status)]++; });
    return c;
  }, [orders]);
  const earned = orders.filter((o) => o.status === 'completed').reduce((s, o) => s + Number(o.amount || 0), 0);
  const shown = orders.filter((o) => (filter === 'all' || groupOf(o.status) === filter)
    && (`${o.title} ${o.person}`).toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <div className="min-h-screen bg-background p-3 sm:p-6">
      <div className="mx-auto max-w-6xl space-y-5">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground sm:text-3xl">{title}</h1>
            <p className="text-sm text-muted-foreground">{orders.length} orders · {counts.waiting} waiting · {subtitle}</p>
          </div>
          <p className="text-sm text-muted-foreground">{viewer === 'freelancer' ? 'Completed value' : 'Completed spend'}: <span className="font-semibold text-foreground">${earned.toFixed(2)}</span></p>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {(Object.keys(GROUPS) as Group[]).map((g) => {
            const meta = GROUPS[g]; const Icon = meta.icon; const on = filter === g;
            return (
              <button key={g} type="button" onClick={() => setFilter(on ? 'all' : g)} aria-pressed={on}
                className={`rounded-2xl border bg-card p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-md ${on ? 'border-primary ring-2 ring-primary/30' : 'border-border'}`}>
                <div className="flex items-center gap-2 text-sm text-muted-foreground"><span className={`h-2.5 w-2.5 rounded-full ${meta.dot}`} />{meta.label}</div>
                <div className="mt-2 flex items-center justify-between"><span className="text-3xl font-bold text-foreground">{counts[g]}</span><Icon className="h-5 w-5 text-muted-foreground" /></div>
                <p className="mt-1 text-xs text-muted-foreground">{meta.hint}</p>
              </button>
            );
          })}
        </div>

        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {(['all', 'active', 'waiting', 'completed', 'returned'] as const).map((g) => (
                <button key={g} type="button" onClick={() => setFilter(g)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${filter === g ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-muted-foreground hover:bg-muted'}`}>
                  {g === 'all' ? `All (${orders.length})` : `${GROUPS[g].label} (${counts[g]})`}
                </button>
              ))}
            </div>
            <div className="relative sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search orders" className="h-9 rounded-full pl-9" aria-label="Search orders" />
            </div>
          </div>

          {shown.length === 0 ? (
            <p className="p-10 text-center text-sm text-muted-foreground">{orders.length === 0 ? 'No orders yet.' : 'No orders match this filter.'}</p>
          ) : (
            <>
              <div className="hidden grid-cols-[1fr_2.2fr_1.6fr_1.2fr_1.2fr_0.9fr] gap-4 px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground md:grid">
                <span>Order</span><span>Service</span><span>{personLabel}</span><span>Date</span><span>Status</span><span className="text-right">Total</span>
              </div>
              <ul className="divide-y divide-border">
                {shown.map((o) => {
                  const meta = GROUPS[groupOf(o.status)];
                  return (
                    <li key={o.id}>
                      <button type="button" onClick={() => onOpen(o.id)}
                        className="grid w-full grid-cols-[1fr_auto] gap-x-4 gap-y-1 px-4 py-3 text-left transition-colors hover:bg-muted/50 md:grid-cols-[1fr_2.2fr_1.6fr_1.2fr_1.2fr_0.9fr] md:items-center">
                        <span className="hidden font-mono text-xs text-muted-foreground md:block">#{o.id.slice(0, 6).toUpperCase()}</span>
                        <span className="min-w-0">
                          <span className="line-clamp-1 text-sm font-semibold text-foreground">{o.title}</span>
                          {(o.status === 'pending' || o.status === 'in_progress') && (
                            <DeadlineCountdown deadline={o.delivery_deadline} overdueAt={o.overdue_at} viewer={viewer} className="mt-0.5" />
                          )}
                        </span>
                        <span className="order-3 flex min-w-0 items-center gap-2 md:order-none">
                          <Avatar className="h-7 w-7 shrink-0">
                            {o.avatar ? <AvatarImage src={o.avatar} alt={o.person} className="object-cover" /> : null}
                            <AvatarFallback className="text-[10px]">{o.person.slice(0, 2).toUpperCase()}</AvatarFallback>
                          </Avatar>
                          <span className="truncate text-sm text-foreground">{o.person}</span>
                        </span>
                        <span className="hidden text-sm text-muted-foreground md:block">{new Date(o.created_at).toLocaleDateString()}</span>
                        <span className="order-4 md:order-none">
                          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${meta.pill}`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />{statusLabel(o.status)}
                          </span>
                        </span>
                        <span className="order-2 text-right font-mono text-sm font-semibold text-foreground md:order-none">${Number(o.amount).toFixed(2)}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
