export const EXPLORE_PAGE_SIZE = 18;

/** Split the Explore order into pages of 18, matching the public Explore pagination. */
export function chunkExplorePages<T>(items: T[], size = EXPLORE_PAGE_SIZE): T[][] {
  const pages: T[][] = [];
  for (let i = 0; i < items.length; i += size) pages.push(items.slice(i, i + size));
  return pages;
}

/**
 * Move one gig by `delta` places and return the ids to pin, in order.
 * Only the prefix that is manually decided is pinned, so gigs after it keep automatic ranking.
 */
export function moveInExploreOrder(ids: string[], pinnedCount: number, index: number, delta: number): string[] | null {
  const target = index + delta;
  if (index < 0 || index >= ids.length || target < 0 || target >= ids.length) return null;
  const next = [...ids];
  [next[index], next[target]] = [next[target], next[index]];
  return next.slice(0, Math.max(pinnedCount, index + 1, target + 1));
}
