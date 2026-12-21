import test from 'node:test';
import assert from 'node:assert/strict';
import { dailyPick, dayNumber } from '../src/lib/dailyRotation';

const gigs = Array.from({ length: 30 }, (_, i) => ({ id: `gig-${i}` }));
const ids = (list: { id: string }[]) => list.map((g) => g.id);

test("yesterday's gigs are not shown today, nor today's tomorrow", () => {
  for (let day = 20000; day < 20400; day++) {
    const today = ids(dailyPick(gigs, 13, day));
    const tomorrow = new Set(ids(dailyPick(gigs, 13, day + 1)));
    assert.equal(today.length, 13);
    assert.deepEqual(today.filter((id) => tomorrow.has(id)), []);
  }
});

test('everyone sees the same gigs during one day', () => {
  const start = Date.UTC(2026, 11, 21);
  assert.deepEqual(
    ids(dailyPick(gigs, 4, dayNumber(start + 1000))),
    ids(dailyPick([...gigs].reverse(), 4, dayNumber(start + 86_399_000))),
  );
});

test('all gigs still show when there are fewer than the slots', () => {
  assert.equal(dailyPick(gigs.slice(0, 3), 4, 5).length, 3);
});
