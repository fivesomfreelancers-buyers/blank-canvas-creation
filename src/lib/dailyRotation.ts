/** Whole days since 1970 (UTC). Every visitor sees the same set on the same day. */
export const dayNumber = (now: number = Date.now()) => Math.floor(now / 86_400_000);

const hash = (value: string) => {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

/**
 * Picks today's block of items. Items are put in a fixed mixed order and each day
 * takes the next block, so yesterday's items are not repeated today whenever there
 * are at least twice as many items as slots. The cycle restarts by itself forever.
 */
export function dailyPick<T extends { id: string }>(items: T[], count: number, day: number = dayNumber()): T[] {
  const ordered = [...items].sort((a, b) => hash(a.id) - hash(b.id) || a.id.localeCompare(b.id));
  const n = ordered.length;
  if (n === 0 || count <= 0) return [];
  const take = Math.min(count, n);
  const start = (((day * count) % n) + n) % n;
  return Array.from({ length: take }, (_, i) => ordered[(start + i) % n]);
}
