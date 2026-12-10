import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { chunkExplorePages, moveInExploreOrder } from '../src/lib/exploreOrder';

describe('explore order', () => {
  it('splits gigs into pages of 18', () => {
    const pages = chunkExplorePages(Array.from({ length: 40 }, (_, i) => i));
    assert.deepEqual(pages.map(p => p.length), [18, 18, 4]);
  });
  it('moving a gig up pins only the decided prefix', () => {
    assert.deepEqual(moveInExploreOrder(['a', 'b', 'c', 'd'], 0, 2, -1), ['a', 'c', 'b']);
  });
  it('keeps existing pinned gigs pinned', () => {
    assert.deepEqual(moveInExploreOrder(['a', 'b', 'c', 'd'], 4, 0, 1), ['b', 'a', 'c', 'd']);
  });
  it('cannot move past the ends', () => {
    assert.equal(moveInExploreOrder(['a', 'b'], 0, 0, -1), null);
    assert.equal(moveInExploreOrder(['a', 'b'], 0, 1, 1), null);
  });
});
