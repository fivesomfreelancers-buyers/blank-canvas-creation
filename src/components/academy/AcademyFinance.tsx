import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowUpRight, Wifi, Clock, TrendingUp, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { db } from '@/lib/academy';
import { readAllPages } from '@/lib/paginatedRead';
import { academyWalletTotals, academyWithdrawalPreview } from '@/lib/academyWallet';
import { toast } from 'sonner';

type Props = { instructorId?: string; holder?: string; enrollments?: { id: string; label: string }[]; nameOf?: (id: string) => string };
const money = (n: number) => `$${Number(n).toFixed(2)}`;
export default function AcademyFinance({ instructorId, holder, enrollments = [], nameOf = id => id }: Props) {
  const staff = !instructorId;
  const client = useQueryClient();
  const [amount, setAmount] = useState('20');
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [destination, setDestination] = useState('');
  const [enrollment, setEnrollment] = useState('');
  const [paid, setPaid] = useState('');
  const [reference, setReference] = useState('');
  const [reviews, setReviews] = useState<Record<string, { reference: string; note: string }>>({});
  const query = useQuery({ queryKey: ['academy-finance', instructorId ?? 'staff'], queryFn: async () => {
    const read = (table: string) => readAllPages<any>((f, t) => { let q = db.from(table).select('*').order('created_at', { ascending: false }).order('id'); if (instructorId) q = q.eq('instructor_id', instructorId); return q.range(f, t); });
    const [payments, withdrawals] = await Promise.all([read('academy_payments'), read('academy_withdrawals')]);
    return { payments, withdrawals };
  }});
  const write = useMutation({ mutationFn: async ({ fn, args }: { fn: string; args: Record<string, unknown> }) => { const { data, error } = await db.rpc(fn, args); if (error) throw error; return data; }, onSuccess: (_, v) => { client.invalidateQueries({ queryKey: ['academy-finance'] }); if (v.fn === 'academy_request_withdrawal') setWithdrawOpen(false); toast.success(v.fn === 'academy_confirm_payment' ? 'Payment confirmed and credited to Academy earnings.' : v.fn === 'academy_request_withdrawal' ? 'Withdrawal request submitted for staff review.' : 'Withdrawal updated.'); }, onError: (e: any) => toast.error(e.message) });
  if (query.isLoading) return <p className="p-6 text-muted-foreground">Loading Academy wallet…</p>;
  if (query.isError) return <div className="rounded-2xl border border-destructive p-6"><p>Academy wallet could not be loaded. No balance is shown.</p><Button variant="outline" onClick={() => query.refetch()}>Retry</Button></div>;
  const { payments, withdrawals } = query.data!;
  const totals = academyWalletTotals(payments, withdrawals);
  const preview = academyWithdrawalPreview(Number(amount), totals.available);
  const confirmed = new Set(payments.map(p => p.enrollment_id));
  const availableEnrollments = enrollments.filter(e => !confirmed.has(e.id));
  return <div className={staff ? "space-y-6" : "dash-fade mx-auto w-full max-w-5xl space-y-6 p-1 sm:p-4"}>
    {!staff && <div><h2 className="text-3xl font-bold">Wallet</h2><p className="mt-1 text-muted-foreground">Manage your earnings and withdrawals</p></div>}
    {staff && <div className="grid gap-4 sm:grid-cols-3">{[['Confirmed earnings', totals.total], ['Pending withdrawals', totals.pending], ['Completed withdrawals', totals.completed]].map(([label, value]) => <div key={label} className="rounded-2xl border border-border bg-card p-5"><p className="text-sm text-muted-foreground">{label}</p><p className="mt-2 text-3xl font-bold">{money(Number(value))}</p></div>)}</div>}
    {staff ? <form className="space-y-4 rounded-2xl border border-border bg-card p-6" onSubmit={e => { e.preventDefault(); write.mutate({ fn: 'academy_confirm_payment', args: { _enrollment_id: enrollment, _amount: Number(paid), _reference: reference } }); }}>
      <h2 className="text-xl font-bold">Confirm external course payment</h2><p className="text-sm text-muted-foreground">Only confirm money actually received through mobile money or bank transfer. One payment per enrollment; the receipt reference must be unique.</p>
      <Label>Student & course</Label><Select value={enrollment} onValueChange={setEnrollment}><SelectTrigger aria-label="Student & course"><SelectValue placeholder="Choose enrollment" /></SelectTrigger><SelectContent>{availableEnrollments.map(e => <SelectItem key={e.id} value={e.id}>{e.label}</SelectItem>)}</SelectContent></Select>
      <div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="academy-paid">Amount received (USD)</Label><Input id="academy-paid" type="number" min="0.01" step="0.01" required value={paid} onChange={e => setPaid(e.target.value)} /></div><div className="space-y-2"><Label htmlFor="academy-reference">Receipt reference</Label><Input id="academy-reference" required minLength={3} maxLength={200} value={reference} onChange={e => setReference(e.target.value)} /></div></div>
      <Button disabled={!enrollment || write.isPending}>Confirm received payment</Button>
    </form> : <>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:items-start">
        <div className="space-y-4">
          <div className="fs-bank-card" aria-label="Fivesom instructor wallet card">
            <span className="fs-bank-card__shine" aria-hidden="true" />
            <div className="relative flex items-start justify-between"><p className="text-xl font-extrabold tracking-tight">Fivesom</p><Wifi className="h-6 w-6 rotate-90 opacity-90" aria-hidden="true" /></div>
            <div className="relative mt-5 flex items-end justify-between gap-4"><span className="fs-bank-card__chip" aria-hidden="true" /><div className="text-right"><p className="text-xs font-medium opacity-85">Available Balance</p><p className="text-4xl font-extrabold leading-tight tabular-nums">{money(totals.available)}</p></div></div>
            <p className="relative mt-6 truncate text-lg font-semibold uppercase tracking-[0.28em]">{holder || 'Fivesom Instructor'}</p>
            <div className="relative mt-3 flex items-end justify-between"><div className="text-[10px] font-semibold uppercase tracking-wider"><p className="opacity-70">Academy</p><p className="text-sm tracking-normal">Instructor</p></div><div className="flex" aria-hidden="true"><span className="fs-bank-card__dot" /><span className="fs-bank-card__dot fs-bank-card__dot--light" /></div></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="dash-tile rounded-2xl border border-border bg-card p-4"><p className="flex items-center gap-1.5 text-xs text-muted-foreground"><Clock className="h-3.5 w-3.5" />Pending Withdrawals</p><p className="mt-1 text-2xl font-bold tabular-nums text-amber-600 dark:text-amber-400">{money(totals.pending)}</p><p className="text-[11px] text-muted-foreground">Reserved for staff review</p></div>
            <div className="dash-tile rounded-2xl border border-border bg-card p-4"><p className="flex items-center gap-1.5 text-xs text-muted-foreground"><TrendingUp className="h-3.5 w-3.5" />Total Earned</p><p className="mt-1 text-2xl font-bold tabular-nums">{money(totals.total)}</p><p className="text-[11px] text-muted-foreground">Confirmed student payments</p></div>
          </div>
        </div>
        <div className="dash-tile rounded-2xl border border-border bg-card p-5 sm:p-6">
          <h2 className="flex items-center gap-3 text-xl font-bold"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary"><ArrowUpRight className="h-5 w-5" /></span>Withdraw Funds</h2>
          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between"><dt className="text-muted-foreground">Available balance</dt><dd className="font-bold">{money(totals.available)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Fivesom fee (15%)</dt><dd className="font-semibold text-destructive">-{money(academyWithdrawalPreview(totals.available, totals.available).fee)}</dd></div>
            <div className="flex items-center justify-between border-t border-border pt-3"><dt className="font-semibold">Final withdraw amount</dt><dd className="text-2xl font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400">{money(academyWithdrawalPreview(totals.available, totals.available).net)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Minimum withdrawal</dt><dd className="font-bold">$20.00</dd></div>
          </dl>
          <div className="mt-4"><div className="mb-1 flex justify-between text-[11px] text-muted-foreground"><span>{money(totals.available)} available</span><span>$20.00 minimum</span></div><div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-all duration-700" style={{ width: `${Math.min(100, totals.available / 20 * 100)}%` }} /></div></div>
          <p className="mt-4 flex gap-2 rounded-xl bg-primary/10 p-3 text-xs text-muted-foreground"><Info className="h-4 w-4 shrink-0 text-primary" />Only real student payments confirmed by Admin/Founder are withdrawable. Course-price estimates and gig earnings are excluded.</p>
          <Button disabled={totals.available < 20 || write.isPending} onClick={() => { setAmount(String(totals.available)); setWithdrawOpen(true); }} className="mt-4 h-12 w-full text-base"><ArrowUpRight className="mr-2 h-4 w-4" />Withdraw</Button>
          {totals.available < 20 && <p className="mt-2 text-center text-xs text-muted-foreground">Reach $20.00 to unlock withdrawals.</p>}
        </div>
      </div>
      <Dialog open={withdrawOpen} onOpenChange={setWithdrawOpen}><DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-2xl"><DialogHeader><DialogTitle>Request withdrawal</DialogTitle><DialogDescription>Choose an amount from your confirmed Academy balance. Staff sends payouts manually.</DialogDescription></DialogHeader>
        <form className="space-y-4" onSubmit={e => { e.preventDefault(); if (preview.allowed) write.mutate({ fn: 'academy_request_withdrawal', args: { _amount: Number(amount), _destination: destination } }); }}>
          <div className="space-y-2"><Label htmlFor="academy-withdraw-amount">Withdrawal amount (USD)</Label><Input id="academy-withdraw-amount" type="number" min={20} step="0.01" max={totals.available} required value={amount} onChange={e => setAmount(e.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor="academy-destination">Payment provider & account</Label><Input id="academy-destination" required minLength={5} maxLength={500} placeholder="Mobile money or bank · account name and number" value={destination} onChange={e => setDestination(e.target.value)} /></div>
          <dl className="space-y-3 text-sm"><div className="flex justify-between"><dt>Fivesom fee (15%)</dt><dd>-{money(preview.fee)}</dd></div><div className="flex justify-between border-t pt-3"><dt>Final withdraw amount</dt><dd className="text-xl font-bold text-primary">{money(preview.net)}</dd></div></dl>
          <Button disabled={!preview.allowed || destination.trim().length < 5 || write.isPending} className="h-12 w-full">Submit withdrawal request</Button>
        </form>
      </DialogContent></Dialog>
    </>}
    <div className="space-y-4 rounded-2xl border border-border bg-card p-5 sm:p-6"><h2 className="text-xl font-bold">{staff ? 'Instructor withdrawal requests' : 'Transaction History'}</h2>{!withdrawals.length && <p className="py-8 text-center text-muted-foreground">No transactions yet</p>}
      {!staff ? withdrawals.map(w => <div key={w.id} className="flex items-center justify-between gap-3 rounded-xl border border-border p-4 transition-colors hover:bg-muted/40">
        <div className="flex min-w-0 items-center gap-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary"><ArrowUpRight className="h-5 w-5" /></div><div className="min-w-0"><p className="truncate font-medium">Withdrawal to {w.destination || 'account'}</p><p className="text-sm text-muted-foreground">{new Date(w.created_at).toLocaleDateString()}</p>{w.payment_reference && <p className="break-words text-xs text-muted-foreground">Payout reference: {w.payment_reference}</p>}{w.review_note && <p className="break-words text-xs text-muted-foreground">Staff note: {w.review_note}</p>}</div></div>
        <div className="shrink-0 text-right"><p className="font-bold tabular-nums">-{money(w.amount)}</p><p className="text-xs text-muted-foreground">Fee (15%): -{money(w.fee_amount)} · Net: {money(w.net_amount)}</p><Badge variant="secondary" className={`mt-1 capitalize ${w.status === 'completed' ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : w.status === 'rejected' ? 'bg-destructive/15 text-destructive' : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'}`}>{w.status}</Badge></div>
      </div>) : withdrawals.map(w => <div key={w.id} className="space-y-3 rounded-xl border border-border p-4"><div className="flex flex-wrap justify-between gap-3"><div><p className="font-semibold">{staff ? nameOf(w.instructor_id) : 'Academy withdrawal'} · {money(w.amount)}</p><p className="break-words text-sm text-muted-foreground">{w.destination}</p><p className="text-xs text-muted-foreground">{new Date(w.created_at).toLocaleDateString()} · Fee {money(w.fee_amount)} · Net {money(w.net_amount)}</p>{w.payment_reference && <p className="text-sm">Payout reference: {w.payment_reference}</p>}{w.review_note && <p className="text-sm">Staff note: {w.review_note}</p>}</div><Badge variant="secondary" className="h-fit capitalize">{w.status}</Badge></div>
        {staff && w.status === 'pending' && <div className="grid gap-3 sm:grid-cols-2"><Input aria-label={`Payout reference ${w.id}`} placeholder="Actual payout reference (after sending money)" value={reviews[w.id]?.reference ?? ''} onChange={e => setReviews({ ...reviews, [w.id]: { note: reviews[w.id]?.note ?? '', reference: e.target.value } })} /><Input aria-label={`Review note ${w.id}`} placeholder="Staff note / rejection reason" value={reviews[w.id]?.note ?? ''} onChange={e => setReviews({ ...reviews, [w.id]: { reference: reviews[w.id]?.reference ?? '', note: e.target.value } })} /><Button disabled={write.isPending || (reviews[w.id]?.reference.trim().length ?? 0) < 3} onClick={() => write.mutate({ fn: 'academy_review_withdrawal', args: { _id: w.id, _decision: 'completed', _reference: reviews[w.id]?.reference, _note: reviews[w.id]?.note } })}>Mark paid</Button><Button variant="destructive" disabled={write.isPending || (reviews[w.id]?.note.trim().length ?? 0) < 3} onClick={() => write.mutate({ fn: 'academy_review_withdrawal', args: { _id: w.id, _decision: 'rejected', _note: reviews[w.id]?.note } })}>Reject request</Button></div>}
      </div>)}
    </div>
    {staff && <div className="space-y-3 rounded-2xl border border-border bg-card p-6"><h2 className="text-xl font-bold">Confirmed course payments</h2>{!payments.length && <p className="text-sm text-muted-foreground">No payments confirmed yet.</p>}{payments.map(p => <div key={p.id} className="flex flex-wrap justify-between gap-3 border-b py-3"><div><p className="font-semibold">{nameOf(p.instructor_id)}</p><p className="text-sm text-muted-foreground">{enrollments.find(e => e.id === p.enrollment_id)?.label} · {p.payment_reference}</p></div><b>{money(p.amount)}</b></div>)}</div>}
  </div>;
}