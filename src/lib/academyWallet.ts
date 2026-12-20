import { withdrawalBreakdown } from './orderAmounts';

export const ACADEMY_MIN_WITHDRAWAL = 20;
export function academyWalletTotals(payments: { amount: number | string }[], withdrawals: { amount: number | string; status: string }[]) {
  const total = payments.reduce((s, p) => s + Number(p.amount), 0);
  const pending = withdrawals.filter(w => w.status === 'pending').reduce((s, w) => s + Number(w.amount), 0);
  const completed = withdrawals.filter(w => w.status === 'completed').reduce((s, w) => s + Number(w.amount), 0);
  return { total, pending, completed, available: Math.max(0, Math.round((total - pending - completed) * 100) / 100) };
}
export function academyWithdrawalPreview(amount: number, available: number) {
  return { ...withdrawalBreakdown(amount), allowed: Number.isFinite(amount) && amount >= ACADEMY_MIN_WITHDRAWAL && amount <= available && Math.abs(amount * 100 - Math.round(amount * 100)) < 0.000001 };
}