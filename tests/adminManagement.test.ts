import test from 'node:test';
import assert from 'node:assert/strict';
import { readAllPages } from '../src/lib/paginatedRead';
import { academyManagementStats } from '../src/lib/adminAcademyStats';

test('user directory reads beyond 1,000 and preserves every unique row', async () => {
  const records = Array.from({ length: 1251 }, (_, id) => ({ id }));
  const calls: number[][] = [];
  const result = await readAllPages(async (from, to) => {
    calls.push([from, to]);
    return { data: records.slice(from, to + 1), error: null };
  });
  assert.equal(result.length, 1251);
  assert.equal(result[1250].id, 1250);
  assert.deepEqual(calls, [[0, 499], [500, 999], [1000, 1499]]);
});

test('failed later pages never report a partial total as complete', async () => {
  await assert.rejects(readAllPages(async (from) => from === 0
    ? { data: Array.from({ length: 500 }, (_, id) => ({ id })), error: null }
    : { data: null, error: { message: 'Permission denied' } }), /Permission denied/);
});

test('Academy figures remain separate and course prices cannot count as verified sales', () => {
  const stats = academyManagementStats([
    { id: 'free', instructor_id: 'teacher', price: 0, status: 'published' },
    { id: 'priced', instructor_id: 'teacher', price: 20, status: 'draft' },
  ], [
    { id: 'one', course_id: 'free', student_id: 'student', created_at: '2026-12-04' },
    { id: 'two', course_id: 'priced', student_id: 'student', created_at: '2026-12-04' },
  ], [
    { plan: 'golden', status: 'approved' }, { plan: 'platinum', status: 'approved' },
    { plan: 'platinum', status: 'pending_review' },
  ]);
  assert.equal(stats.students, 1);
  assert.equal(stats.enrollments, 2);
  assert.equal(stats.freeEnrollments, 1);
  assert.equal(stats.pricedEnrollments, 1);
  assert.equal(stats.golden, 1);
  assert.equal(stats.platinum, 1);
  assert.equal(stats.pending, 1);
  assert.equal(stats.verifiedRevenue, null);
});