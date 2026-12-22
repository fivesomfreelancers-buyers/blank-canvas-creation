import test from 'node:test';
import assert from 'node:assert/strict';
import { courseIntroError } from '../src/lib/courseIntroMedia';

test('course intro accepts up to one minute', () => {
  assert.equal(courseIntroError(30), null);
  assert.equal(courseIntroError(60), null);
});
test('course intro rejects any duration over one minute', () => {
  assert.ok(courseIntroError(60.01));
  assert.ok(courseIntroError(120));
});
test('unreadable intro duration cannot be accepted', () => {
  for (const duration of [0, NaN, Infinity]) assert.ok(courseIntroError(duration));
});