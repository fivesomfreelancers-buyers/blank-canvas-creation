import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { chunkExplorePages, moveInExploreOrder, reorderExploreOrder } from '../src/lib/exploreOrder';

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
  it('dragging a gig to another page places it there and pins up to it', () => {
    const r = reorderExploreOrder(['a', 'b', 'c', 'd', 'e'], 0, 0, 3);
    assert.deepEqual(r?.order, ['b', 'c', 'd', 'a', 'e']);
    assert.deepEqual(r?.pinned, ['b', 'c', 'd', 'a']);
  });
  it('dragging a gig upwards keeps earlier pins', () => {
    const r = reorderExploreOrder(['a', 'b', 'c', 'd', 'e'], 5, 4, 1);
    assert.deepEqual(r?.order, ['a', 'e', 'b', 'c', 'd']);
    assert.equal(r?.pinned.length, 5);
  });
  it('dropping a gig on itself changes nothing', () => {
    assert.equal(reorderExploreOrder(['a', 'b'], 0, 1, 1), null);
  });
});
