import test from 'node:test';
import assert from 'node:assert/strict';
import { gigTitleFeedback } from '../src/lib/gigTitleFeedback';

test('common title spelling mistakes show a correction', () => {
  assert.deepEqual(gigTitleFeedback('I will desgin a profesional logo'), [
    'Check “desgin”: did you mean “design”?',
    'Check “profesional”: did you mean “professional”?',
  ]);
});
test('correcting the title clears its warnings', () => {
  assert.deepEqual(gigTitleFeedback('I will design a professional logo'), []);
});
test('unknown names and Somali words are not treated as spelling mistakes', () => {
  assert.deepEqual(gigTitleFeedback('Waxaan kuu sameynayaa muuqaal qurux badan'), []);
  assert.deepEqual(gigTitleFeedback('I will build a React website for FIVESOM'), []);
});
test('numbers-only titles, repeated punctuation and all capitals get guidance', () => {
  assert.ok(gigTitleFeedback('12345').some(x => x.includes('words')));
  assert.ok(gigTitleFeedback('I will design your logo!!!').some(x => x.includes('exclamation')));
  assert.ok(gigTitleFeedback('I WILL DESIGN YOUR LOGO').some(x => x.includes('capitalization')));
});
test('empty titles are not marked wrong before typing', () => {
  assert.deepEqual(gigTitleFeedback(''), []);
});