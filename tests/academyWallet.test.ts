import test from 'node:test';
import assert from 'node:assert/strict';
import { academyWalletTotals, academyWithdrawalPreview } from '../src/lib/academyWallet';
test('Academy minimum withdrawal is $20 before fees', () => {
  assert.equal(academyWithdrawalPreview(19.99, 100).allowed, false);
  assert.equal(academyWithdrawalPreview(20, 100).allowed, true);
});
test('Fivesom takes 15% and instructor receives 85%', () => {
  assert.deepEqual(academyWithdrawalPreview(20, 100), { gross: 20, fee: 3, net: 17, allowed: true });
});
test('Only confirmed earnings minus reserved and paid withdrawals are available', () => {
  assert.deepEqual(academyWalletTotals([{ amount: 100 }], [{ amount: 20, status: 'pending' }, { amount: 30, status: 'completed' }, { amount: 40, status: 'rejected' }]), { total: 100, pending: 20, completed: 30, available: 50 });
  assert.equal(academyWithdrawalPreview(51, 50).allowed, false);
});