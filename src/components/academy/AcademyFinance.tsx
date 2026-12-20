import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Wallet, ArrowUpRight, Wifi } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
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
  const write = useMutation({ mutationFn: async ({ fn, args }: { fn: string; args: Record<string, unknown> }) => { const { data, error } = await db.rpc(fn, args); if (error) throw error; return data; }, onSuccess: (_, v) => { client.invalidateQueries({ queryKey: ['academy-finance'] }); toast.success(v.fn === 'academy_confirm_payment' ? 'Payment confirmed and credited to Academy earnings.' : v.fn === 'academy_request_withdrawal' ? 'Withdrawal request submitted for staff review.' : 'Withdrawal updated.'); }, onError: (e: any) => toast.error(e.message) });
  if (query.isLoading) return <p className="p-6 text-muted-foreground">Loading Academy wallet…</p>;
  if (query.isError) return <div className="rounded-2xl border border-destructive p-6"><p>Academy wallet could not be loaded. No balance is shown.</p><Button variant="outline" onClick={() => query.refetch()}>Retry</Button></div>;
  const { payments, withdrawals } = query.data!;
  const totals = academyWalletTotals(payments, withdrawals);
  const preview = academyWithdrawalPreview(Number(amount), totals.available);
  const confirmed = new Set(payments.map(p => p.enrollment_id));
  const availableEnrollments = enrollments.filter(e => !confirmed.has(e.id));
  return <div className="space-y-6">
    <div className="grid gap-4 sm:grid-cols-3">{[['Confirmed earnings', totals.total], ['Pending withdrawals', totals.pending], ['Completed withdrawals', totals.completed]].map(([label, value]) => <div key={label} className="rounded-2xl border border-border bg-card p-5"><p className="text-sm text-muted-foreground">{label}</p><p className="mt-2 text-3xl font-bold">{money(Number(value))}</p></div>)}</div>
    {staff ? <form className="space-y-4 rounded-2xl border border-border bg-card p-6" onSubmit={e => { e.preventDefault(); write.mutate({ fn: 'academy_confirm_payment', args: { _enrollment_id: enrollment, _amount: Number(paid), _reference: reference } }); }}>
      <h2 className="text-xl font-bold">Confirm external course payment</h2><p className="text-sm text-muted-foreground">Only confirm money actually received through mobile money or bank transfer. One payment per enrollment; the receipt reference must be unique.</p>
      <Label>Student & course</Label><Select value={enrollment} onValueChange={setEnrollment}><SelectTrigger aria-label="Student & course"><SelectValue placeholder="Choose enrollment" /></SelectTrigger><SelectContent>{availableEnrollments.map(e => <SelectItem key={e.id} value={e.id}>{e.label}</SelectItem>)}</SelectContent></Select>
      <div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="academy-paid">Amount received (USD)</Label><Input id="academy-paid" type="number" min="0.01" step="0.01" required value={paid} onChange={e => setPaid(e.target.value)} /></div><div className="space-y-2"><Label htmlFor="academy-reference">Receipt reference</Label><Input id="academy-reference" required minLength={3} maxLength={200} value={reference} onChange={e => setReference(e.target.value)} /></div></div>
      <Button disabled={!enrollment || write.isPending}>Confirm received payment</Button>
    </form> : <div className="grid items-start gap-6 xl:grid-cols-2">
      <div className="fs-bank-card" aria-label="Fivesom instructor wallet card"><span className="fs-bank-card__shine" aria-hidden="true" /><div className="relative flex justify-between"><p className="text-2xl font-extrabold">Fivesom</p><Wifi className="h-6 w-6 rotate-90" /></div><div className="relative mt-8"><p className="text-sm opacity-85">Available Academy Balance</p><p className="mt-2 text-5xl font-bold">{money(totals.available)}</p></div><p className="relative mt-8 text-xl font-semibold">{holder || 'Fivesom Instructor'}</p><p className="relative mt-2 text-sm opacity-85">Instructor · Academy earnings only</p></div>
      <form className="space-y-4 rounded-2xl border border-border bg-card p-6 sm:p-8" onSubmit={e => { e.preventDefault(); if (preview.allowed) write.mutate({ fn: 'academy_request_withdrawal', args: { _amount: Number(amount), _destination: destination } }); }}>
        <h2 className="flex items-center gap-3 text-2xl font-bold"><Wallet className="text-primary" />Withdraw Funds</h2>
        <div className="space-y-2"><Label htmlFor="academy-withdraw-amount">Withdrawal amount (USD)</Label><Input id="academy-withdraw-amount" type="number" min={20} step="0.01" max={totals.available} required value={amount} onChange={e => setAmount(e.target.value)} /></div>
        <div className="space-y-2"><Label htmlFor="academy-destination">Payment provider & account</Label><Input id="academy-destination" required minLength={5} maxLength={500} placeholder="Mobile money or bank · account name and number" value={destination} onChange={e => setDestination(e.target.value)} /></div>
        <dl className="space-y-3"><div className="flex justify-between"><dt>Minimum withdrawal</dt><dd className="font-bold">$20.00</dd></div><div className="flex justify-between"><dt>Fivesom fee (15%)</dt><dd className="font-bold">-{money(preview.fee)}</dd></div><div className="flex justify-between border-t pt-3"><dt>Final withdraw amount</dt><dd className="text-2xl font-bold text-primary">{money(preview.net)}</dd></div></dl>
        <Button disabled={!preview.allowed || destination.trim().length < 5 || write.isPending} className="h-12 w-full"><ArrowUpRight />Withdraw</Button>
        <p className="text-sm text-muted-foreground">Minimum $20.00 before the 15% fee. Only payments confirmed by Admin/Founder count. Pending requests reserve your balance; staff sends the payout manually.</p>
      </form>
    </div>}
    <div className="space-y-4 rounded-2xl border border-border bg-card p-6"><h2 className="text-xl font-bold">{staff ? 'Instructor withdrawal requests' : 'Transaction History'}</h2>{!withdrawals.length && <p className="text-sm text-muted-foreground">No Academy withdrawal requests yet.</p>}
      {withdrawals.map(w => <div key={w.id} className="space-y-3 rounded-xl border border-border p-4"><div className="flex flex-wrap justify-between gap-3"><div><p className="font-semibold">{staff ? nameOf(w.instructor_id) : 'Academy withdrawal'} · {money(w.amount)}</p><p className="break-words text-sm text-muted-foreground">{w.destination}</p><p className="text-xs text-muted-foreground">{new Date(w.created_at).toLocaleDateString()} · Fee {money(w.fee_amount)} · Net {money(w.net_amount)}</p>{w.payment_reference && <p className="text-sm">Payout reference: {w.payment_reference}</p>}{w.review_note && <p className="text-sm">Staff note: {w.review_note}</p>}</div><Badge variant="secondary" className="h-fit capitalize">{w.status}</Badge></div>
        {staff && w.status === 'pending' && <div className="grid gap-3 sm:grid-cols-2"><Input aria-label={`Payout reference ${w.id}`} placeholder="Actual payout reference (after sending money)" value={reviews[w.id]?.reference ?? ''} onChange={e => setReviews({ ...reviews, [w.id]: { note: reviews[w.id]?.note ?? '', reference: e.target.value } })} /><Input aria-label={`Review note ${w.id}`} placeholder="Staff note / rejection reason" value={reviews[w.id]?.note ?? ''} onChange={e => setReviews({ ...reviews, [w.id]: { reference: reviews[w.id]?.reference ?? '', note: e.target.value } })} /><Button disabled={write.isPending || (reviews[w.id]?.reference.trim().length ?? 0) < 3} onClick={() => write.mutate({ fn: 'academy_review_withdrawal', args: { _id: w.id, _decision: 'completed', _reference: reviews[w.id]?.reference, _note: reviews[w.id]?.note } })}>Mark paid</Button><Button variant="destructive" disabled={write.isPending || (reviews[w.id]?.note.trim().length ?? 0) < 3} onClick={() => write.mutate({ fn: 'academy_review_withdrawal', args: { _id: w.id, _decision: 'rejected', _note: reviews[w.id]?.note } })}>Reject request</Button></div>}
      </div>)}
    </div>
    {staff && <div className="space-y-3 rounded-2xl border border-border bg-card p-6"><h2 className="text-xl font-bold">Confirmed course payments</h2>{!payments.length && <p className="text-sm text-muted-foreground">No payments confirmed yet.</p>}{payments.map(p => <div key={p.id} className="flex flex-wrap justify-between gap-3 border-b py-3"><div><p className="font-semibold">{nameOf(p.instructor_id)}</p><p className="text-sm text-muted-foreground">{enrollments.find(e => e.id === p.enrollment_id)?.label} · {p.payment_reference}</p></div><b>{money(p.amount)}</b></div>)}</div>}
  </div>;
}