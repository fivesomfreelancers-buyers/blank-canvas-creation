import { describe, it, expect } from 'vitest';
import { chunkExplorePages, moveInExploreOrder } from './exploreOrder';

describe('explore order', () => {
  it('splits gigs into pages of 18', () => {
    const pages = chunkExplorePages(Array.from({ length: 40 }, (_, i) => i));
    expect(pages.map(p => p.length)).toEqual([18, 18, 4]);
  });
  it('moving a gig up pins only the decided prefix', () => {
    expect(moveInExploreOrder(['a', 'b', 'c', 'd'], 0, 2, -1)).toEqual(['a', 'c', 'b']);
  });
  it('keeps existing pinned gigs pinned', () => {
    expect(moveInExploreOrder(['a', 'b', 'c', 'd'], 4, 0, 1)).toEqual(['b', 'a', 'c', 'd']);
  });
  it('cannot move past the ends', () => {
    expect(moveInExploreOrder(['a', 'b'], 0, 0, -1)).toBeNull();
    expect(moveInExploreOrder(['a', 'b'], 0, 1, 1)).toBeNull();
  });
});
