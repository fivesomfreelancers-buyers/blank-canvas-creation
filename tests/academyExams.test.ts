import { test } from 'node:test';
import assert from 'node:assert/strict';
import { examQuestionLimit, validateExam, type ExamQuestion } from '../src/lib/academyExams';

const choice: ExamQuestion = { type: 'choice', prompt: 'Which number is even?', options: ['1', '2', '3', '5'], correct: 1, seconds: 30 };
const boolean: ExamQuestion = { type: 'boolean', prompt: 'Two is even.', options: ['True', 'False'], correct: 0, seconds: 30 };
test('Golden allows 50 mixed questions, rejects 51', () => {
  assert.equal(examQuestionLimit('golden'), 50);
  assert.equal(validateExam('Math', Array.from({ length: 50 }, (_, i) => i % 2 ? choice : boolean), 'golden').success, true);
  assert.equal(validateExam('Math', Array(51).fill(choice), 'golden').success, false);
});
test('Platinum allows 100 mixed questions, rejects 101', () => {
  assert.equal(examQuestionLimit('platinum'), 100);
  assert.equal(validateExam('Math', Array.from({ length: 100 }, (_, i) => i % 2 ? choice : boolean), 'platinum').success, true);
  assert.equal(validateExam('Math', Array(101).fill(choice), 'platinum').success, false);
});
test('Multiple choice requires four answers and a valid correct choice', () => {
  assert.equal(validateExam('Math', [choice], 'golden').success, true);
  assert.equal(validateExam('Math', [{ ...choice, options: ['1', '2', '3'] }], 'golden').success, false);
  assert.equal(validateExam('Math', [{ ...choice, correct: 4 }], 'golden').success, false);
});
test('True and False requires exactly two answers', () => {
  assert.equal(validateExam('Math', [boolean], 'golden').success, true);
  assert.equal(validateExam('Math', [{ ...boolean, options: ['True', 'False', 'Maybe'] }], 'golden').success, false);
});
test('No approved plan cannot create exams', () => assert.equal(validateExam('Math', [choice], null).success, false));