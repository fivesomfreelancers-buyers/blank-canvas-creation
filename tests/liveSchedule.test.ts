import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateLiveDetails } from '../src/lib/liveSchedule';

const now = Date.parse('2026-12-06T08:00:00Z');
test('live scheduling accepts a future valid start time', () => {
  assert.equal(validateLiveDetails('2026-12-07T08:00:00Z', '60', now), null);
});
test('live scheduling rejects an invalid or expired time before sending', () => {
  assert.equal(validateLiveDetails('invalid', '60', now), 'Choose a current or future start time.');
  assert.equal(validateLiveDetails('2026-12-06T07:54:00Z', '60', now), 'Choose a current or future start time.');
});
test('live duration must match the existing server range of 1 to 480 minutes', () => {
  for (const duration of ['0', '481', '1.5', 'invalid']) assert.equal(validateLiveDetails('2026-12-07T08:00:00Z', duration, now), 'Enter a duration between 1 and 480 minutes.');
  for (const duration of ['1', '480']) assert.equal(validateLiveDetails('2026-12-07T08:00:00Z', duration, now), null);
});