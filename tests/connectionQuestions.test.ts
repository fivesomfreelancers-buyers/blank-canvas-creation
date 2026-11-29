import { describe, expect, it } from 'vitest';
import { connectionQuestions } from '../src/lib/connectionQuestions';

 describe('buyer connection questions', () => {
  it('always offers exactly four prepared questions', () => {
    expect(connectionQuestions('graphic-design')).toHaveLength(4);
    expect(new Set(connectionQuestions('graphic-design')).size).toBe(4);
  });

  it('tailors the first question to the real service category', () => {
    expect(connectionQuestions('graphic-design')[0]).toBe('Have you completed similar graphic design projects?');
  });

  it('uses a truthful general question when no category exists', () => {
    expect(connectionQuestions()[0]).toBe('Have you completed similar projects?');
  });

  it('keeps category-derived prompt length bounded', () => {
    expect(connectionQuestions(` ${'very-long-category-'.repeat(8)} `)[0].length).toBeLessThan(100);
  });
});
