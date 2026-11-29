const cleanCategory = (category?: string) => {
  const value = (category || '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const shortened = value.length > 48 ? value.slice(0, 48).trim() : value;
  return shortened.replace(/\b[a-z]/g, (letter) => letter.toUpperCase()).replace(/\bAi\b/g, 'AI');
};

/** Four short, editable prompts tailored to the service being viewed. */
export function connectionQuestions(category?: string): string[] {
  const service = cleanCategory(category);
  return [
    service
      ? `Have you completed similar ${service} projects?`
      : 'Have you completed similar projects?',
    'What do you need from me to get started?',
    'Can you deliver within my deadline?',
    'Can you share examples of similar work?',
  ];
}
