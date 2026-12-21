// Local writing hints, not a complete dictionary or a moderation decision.
const commonTypos: Record<string, string> = {
  desgin: 'design', deisgn: 'design', desing: 'design', desginer: 'designer',
  profesional: 'professional', proffesional: 'professional', professionnal: 'professional',
  profeshional: 'professional', loggo: 'logo', vedio: 'video', vidoe: 'video',
  writting: 'writing', traslation: 'translation', tranlsation: 'translation',
  developement: 'development', webiste: 'website', websiet: 'website',
  thumnail: 'thumbnail', thumbanil: 'thumbnail', thumbnailsl: 'thumbnails',
  buisness: 'business', bussiness: 'business', grapic: 'graphic',
  markting: 'marketing', editting: 'editing', willl: 'will', recieve: 'receive',
};

export function gigTitleFeedback(title: string): string[] {
  if (!title.trim()) return [];
  const issues: string[] = [];
  const words = title.match(/[\p{L}\p{N}]+/gu) || [];
  for (const word of new Set(words)) {
    const correction = commonTypos[word.toLowerCase()];
    if (correction) issues.push(`Check “${word}”: did you mean “${correction}”?`);
  }
  if (!/\p{L}/u.test(title)) issues.push('Describe your service with words, not only numbers or symbols.');
  if (/([!?])\1+/.test(title)) issues.push('Remove repeated exclamation marks or question marks.');
  const letters = title.replace(/[^\p{L}]/gu, '');
  if (letters.length >= 8 && letters === letters.toUpperCase() && letters !== letters.toLowerCase()) issues.push('Use normal capitalization instead of writing the whole title in capitals.');
  if (words.length < 3 && /\p{L}/u.test(title)) issues.push('Add more detail so buyers understand the service you offer.');
  return issues;
}