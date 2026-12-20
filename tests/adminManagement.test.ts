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
test('each instructor gets only their own distinct students and an estimated value', async () => {
  const { academyInstructorBreakdown } = await import('../src/lib/adminAcademyStats');
  const rows = academyInstructorBreakdown([
    { id: 'a1', instructor_id: 'A', price: 10, status: 'published' },
    { id: 'a2', instructor_id: 'A', price: 0, status: 'draft' },
    { id: 'b1', instructor_id: 'B', price: 5, status: 'published' },
  ], [
    { id: '1', course_id: 'a1', student_id: 's1', created_at: '2026-12-02' },
    { id: '2', course_id: 'a2', student_id: 's1', created_at: '2026-12-01' },
    { id: '3', course_id: 'a1', student_id: 's2', created_at: '2026-12-03' },
    { id: '4', course_id: 'b1', student_id: 's1', created_at: '2026-12-04' },
  ], ['C']);
  const a = rows.find(r => r.instructorId === 'A')!, b = rows.find(r => r.instructorId === 'B')!, c = rows.find(r => r.instructorId === 'C')!;
  assert.equal(a.students.length, 2);
  assert.equal(a.enrollments, 3);
  assert.equal(a.pricedEnrollments, 2);
  assert.equal(a.listValue, 20);
  assert.equal(a.published, 1);
  assert.deepEqual(a.students.find(s => s.studentId === 's1'), { studentId: 's1', courseIds: ['a1', 'a2'], firstJoined: '2026-12-01' });
  assert.equal(b.students.length, 1);
  assert.equal(b.listValue, 5);
  assert.equal(c.students.length, 0);
});
