
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, Clock, ArrowUpRight, Info, Wifi } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { fetchTotalEarnings } from '@/lib/freelancerEarnings';
import { sumFreelancerEarnings, withdrawalBreakdown, FIVESOM_FEE_PERCENT } from '@/lib/orderAmounts';


const FreelancerWallet = () => {
  const navigate = useNavigate();
  const [earnings, setEarnings] = useState({ available: 0, pending: 0, total: 0 });
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [holder, setHolder] = useState({ name: '', since: '', verified: false });

  useEffect(() => {
    let channel: ReturnType<typeof supabase.channel> | null = null;

    const fetchWalletData = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data: freelancer } = await supabase
          .from('freelancers')
          .select('id, is_verified')
          .eq('user_id', user.id)
          .maybeSingle();

        const { data: profile } = await supabase.from('profiles').select('full_name, created_at').eq('id', user.id).maybeSingle();
        const joined = profile?.created_at || user.created_at;
        setHolder({
          name: profile?.full_name || (user.user_metadata?.full_name as string) || 'Fivesom Member',
          since: joined ? new Date(joined).toLocaleDateString('en-US', { month: '2-digit', year: 'numeric' }) : '',
          verified: !!freelancer?.is_verified,
        });

        // Available balance is maintained by the backend (escrow release on order completion).
        const { data: wallet } = await supabase
          .from('wallets')
          .select('balance')
          .eq('user_id', user.id)
          .maybeSingle();

        // Pending earnings = money still in escrow (order paid, not yet accepted).
        const { data: orders } = await supabase
          .from('orders')
          .select('amount, buyer_service_fee, freelancer_earnings, status')
          .eq('freelancer_id', freelancer?.id || '');

        const { data: withdrawals } = await supabase
          .from('withdrawals')
          .select('*')
          .eq('freelancer_id', freelancer?.id || '')
          .order('requested_at', { ascending: false });

        // Pending earnings exclude the buyer service fee — that belongs to Fivesom.
        const pendingEarnings = sumFreelancerEarnings(
          (orders || []).filter(
            (o) => o.status === 'pending' || o.status === 'in_progress' || o.status === 'delivered'
          ) as any
        );

        setEarnings({
          available: Math.max(0, Number(wallet?.balance || 0)),
          pending: pendingEarnings,
          total: await fetchTotalEarnings(freelancer?.id),
        });


        setTransactions(withdrawals || []);
      } catch (error) {
        console.error('Error fetching wallet data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchWalletData();

    const setupRealtime = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      channel = supabase
        .channel('wallet-updates')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'wallets', filter: `user_id=eq.${user.id}` }, fetchWalletData)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, fetchWalletData)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'withdrawals' }, fetchWalletData)
        .subscribe();
    };
    setupRealtime();

    return () => {
      if (channel) supabase.removeChannel(channel);
    };
  }, []);

  const w = withdrawalBreakdown(earnings.available);
  const MIN = 20;
  const canWithdraw = earnings.available >= MIN;
  const progress = Math.min(100, (earnings.available / MIN) * 100);
  const statusTone = (st: string) => st === 'completed' || st === 'approved' ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : st === 'rejected' ? 'bg-destructive/15 text-destructive' : 'bg-amber-500/15 text-amber-600 dark:text-amber-400';

  return (
    <div className="dash-fade mx-auto w-full max-w-5xl space-y-6 p-1 sm:p-4">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Wallet</h1>
        <p className="mt-1 text-muted-foreground">Manage your earnings and withdrawals</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:items-start">
        <div className="space-y-4">
          {/* Fivesom card */}
          <div className="fs-bank-card" aria-label="Fivesom wallet card">
            <span className="fs-bank-card__shine" aria-hidden="true" />
            <div className="relative flex items-start justify-between">
              <p className="text-xl font-extrabold tracking-tight">Fivesom</p>
              <Wifi className="h-6 w-6 rotate-90 opacity-90" aria-hidden="true" />
            </div>
            <div className="relative mt-5 flex items-end justify-between gap-4">
              <span className="fs-bank-card__chip" aria-hidden="true" />
              <div className="text-right">
                <p className="text-xs font-medium opacity-85">Available Balance</p>
                <p className="text-4xl font-extrabold leading-tight tabular-nums">${earnings.available.toFixed(2)}</p>
              </div>
            </div>
            <p className="relative mt-6 truncate text-lg font-semibold uppercase tracking-[0.28em]">{holder.name || '—'}</p>
            <div className="relative mt-3 flex items-end justify-between">
              <div className="flex gap-6 text-[10px] font-semibold uppercase tracking-wider">
                <div><p className="opacity-70">Member since</p><p className="text-sm tracking-normal">{holder.since || '—'}</p></div>
                <div><p className="opacity-70">{holder.verified ? 'Verified' : 'Fivesom'}</p><p className="text-sm tracking-normal">Seller</p></div>
              </div>
              <div className="flex" aria-hidden="true"><span className="fs-bank-card__dot" /><span className="fs-bank-card__dot fs-bank-card__dot--light" /></div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="dash-tile rounded-2xl border border-border bg-card p-4">
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><Clock className="h-3.5 w-3.5" />Pending Earnings</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-amber-600 dark:text-amber-400">${earnings.pending.toFixed(2)}</p>
              <p className="text-[11px] text-muted-foreground">In escrow until the buyer accepts</p>
            </div>
            <div className="dash-tile rounded-2xl border border-border bg-card p-4">
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><TrendingUp className="h-3.5 w-3.5" />Total Earned</p>
              <p className="mt-1 text-2xl font-bold tabular-nums">${earnings.total.toFixed(2)}</p>
              <p className="text-[11px] text-muted-foreground">Lifetime earnings</p>
            </div>
          </div>
        </div>

        {/* Withdraw */}
        <div className="dash-tile rounded-2xl border border-border bg-card p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary"><ArrowUpRight className="h-5 w-5" /></span>
            <h2 className="text-xl font-bold">Withdraw Funds</h2>
          </div>
          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between"><dt className="text-muted-foreground">Available balance</dt><dd className="font-bold tabular-nums">${w.gross.toFixed(2)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Fivesom fee ({FIVESOM_FEE_PERCENT}%)</dt><dd className="font-semibold tabular-nums text-destructive">-${w.fee.toFixed(2)}</dd></div>
            <div className="flex items-center justify-between border-t border-border pt-3"><dt className="font-semibold">Final withdraw amount</dt><dd className="text-2xl font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400">${w.net.toFixed(2)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Minimum withdrawal</dt><dd className="font-bold tabular-nums">${MIN.toFixed(2)}</dd></div>
          </dl>
          <div className="mt-3">
            <div className="mb-1 flex justify-between text-[11px] text-muted-foreground"><span>${earnings.available.toFixed(2)} earned</span><span>${MIN.toFixed(2)} minimum</span></div>
            <div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-all duration-700" style={{ width: `${progress}%` }} /></div>
          </div>
          <p className="mt-4 flex gap-2 rounded-xl bg-primary/10 p-3 text-xs text-muted-foreground"><Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />Your earnings show the gig price only — the $1 buyer service fee goes to Fivesom.</p>
          <Button className="mt-4 h-12 w-full text-base" onClick={() => navigate('/freelancer/wallet/withdraw')} disabled={!canWithdraw}>
            <ArrowUpRight className="mr-2 h-4 w-4" />Withdraw
          </Button>
          {!canWithdraw && <p className="mt-2 text-center text-xs text-muted-foreground">Reach ${MIN.toFixed(2)} to unlock withdrawals.</p>}
        </div>
      </div>

      {/* Transaction History */}
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <h2 className="text-xl font-bold">Transaction History</h2>
        {loading ? (
          <div className="py-8 text-center text-muted-foreground">Loading transactions...</div>
        ) : transactions.length === 0 ? (
          <div className="py-8 text-center text-muted-foreground">No transactions yet</div>
        ) : (
          <div className="mt-4 space-y-3">
            {transactions.map((transaction) => (
              <div key={transaction.id} className="flex items-center justify-between gap-3 rounded-xl border border-border p-4 transition-colors hover:bg-muted/40">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary"><ArrowUpRight className="h-5 w-5" /></div>
                  <div className="min-w-0">
                    <p className="truncate font-medium">Withdrawal to {transaction.bank_name || transaction.mobile_provider || 'account'}</p>
                    <p className="text-sm text-muted-foreground">{new Date(transaction.requested_at).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-bold tabular-nums">-${Number(transaction.amount).toFixed(2)}</p>
                  <p className="text-xs text-muted-foreground">
                    Fee (15%): -${Number(transaction.fee_amount ?? Number(transaction.amount) * 0.15).toFixed(2)} · Net: $
                    {Number(transaction.net_amount ?? Number(transaction.amount) * 0.85).toFixed(2)}
                  </p>
                  <Badge variant="secondary" className={`mt-1 capitalize ${statusTone(transaction.status)}`}>{transaction.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default FreelancerWallet;
