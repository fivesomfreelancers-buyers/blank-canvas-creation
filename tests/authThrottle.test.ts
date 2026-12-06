import { test } from 'node:test';
import assert from 'node:assert/strict';
import { authCooldownRemaining, clearAuthFailures, recordAuthFailure } from '../src/lib/authThrottle';

test('successful registration clears failures so returning members are not blocked', () => {
  const storage = new Map<string, string>();
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
  } });
  for (let i = 0; i < 5; i++) recordAuthFailure('signup', 'example@test.invalid');
  assert.ok(authCooldownRemaining('signup', 'example@test.invalid') > 0);
  clearAuthFailures('signup', 'example@test.invalid');
  assert.equal(authCooldownRemaining('signup', 'example@test.invalid'), 0);
  assert.equal(recordAuthFailure('signup', 'example@test.invalid'), 0);
  assert.ok(!Array.from(storage.values()).join('').includes('example@test.invalid'));
});