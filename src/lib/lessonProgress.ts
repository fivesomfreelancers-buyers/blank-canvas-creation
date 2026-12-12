export type OrderedLesson = { id: string; position: number };

export function orderedLessons<T extends OrderedLesson>(lessons: T[]): T[] {
  return [...lessons].sort((a, b) => a.position - b.position || a.id.localeCompare(b.id));
}

export function lessonUnlocked(lessons: OrderedLesson[], completed: string[], id: string): boolean {
  const ordered = orderedLessons(lessons);
  const index = ordered.findIndex((lesson) => lesson.id === id);
  return index >= 0 && ordered.slice(0, index).every((lesson) => completed.includes(lesson.id));
}

export function rewindTenSeconds(currentTime: number): number {
  return Math.max(0, currentTime - 10);
}

export function allowedPlaybackTime(requested: number, watched: number): number {
  return Math.min(Math.max(0, requested), Math.max(0, watched));
}