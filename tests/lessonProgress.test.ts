import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lessonUnlocked, rewindTenSeconds, allowedPlaybackTime } from '../src/lib/lessonProgress';

const lessons = [{ id: 'a', position: 0 }, { id: 'b', position: 1 }, { id: 'c', position: 2 }];
test('the first lesson is unlocked and the next stays locked until the first is completed', () => {
  assert.equal(lessonUnlocked(lessons, [], 'a'), true);
  assert.equal(lessonUnlocked(lessons, [], 'b'), false);
  assert.equal(lessonUnlocked(lessons, ['a'], 'b'), true);
});
test('students cannot skip an unfinished earlier lesson', () => {
  assert.equal(lessonUnlocked(lessons, ['a'], 'c'), false);
  assert.equal(lessonUnlocked(lessons, ['a', 'b'], 'c'), true);
  assert.equal(lessonUnlocked(lessons, ['b'], 'c'), false);
});
test('rewind moves back exactly 10 seconds without going below zero', () => {
  assert.equal(rewindTenSeconds(23), 13);
  assert.equal(rewindTenSeconds(4), 0);
});
test('forward seeks cannot pass watched playback', () => {
  assert.equal(allowedPlaybackTime(80, 12), 12);
  assert.equal(allowedPlaybackTime(2, 12), 2);
});