import { z } from 'zod';

export const examQuestionLimit = (plan?: string | null) => plan === 'platinum' ? 100 : plan === 'golden' ? 50 : 0;
export const questionSchema = z.object({
  type: z.enum(['choice', 'boolean']), prompt: z.string().trim().min(1).max(2000),
  options: z.array(z.string().trim().min(1).max(500)), correct: z.number().int().min(0),
  seconds: z.number().int().min(10).max(120),
}).superRefine((q, ctx) => {
  if (q.options.length !== (q.type === 'boolean' ? 2 : 4)) ctx.addIssue({ code: 'custom', message: 'Use two True/False or four A/B/C/D answers.' });
  if (q.correct >= q.options.length) ctx.addIssue({ code: 'custom', message: 'Mark a correct answer.' });
  if (q.type === 'boolean' && (q.options[0] !== 'True' || q.options[1] !== 'False')) ctx.addIssue({ code: 'custom', message: 'Use True and False.' });
});
export type ExamQuestion = z.infer<typeof questionSchema>;
export const newQuestion = (): ExamQuestion => ({ type: 'choice', prompt: '', options: ['', '', '', ''], correct: 0, seconds: 30 });
export function validateExam(title: string, questions: ExamQuestion[], plan?: string | null) {
  return z.object({ title: z.string().trim().min(1).max(200), questions: z.array(questionSchema).min(1).max(examQuestionLimit(plan)) }).safeParse({ title, questions });
}