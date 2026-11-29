import test from 'node:test';
import assert from 'node:assert/strict';
import { popularServiceTags } from '../src/lib/homeDiscovery';
import type { SearchGigResult } from '../src/hooks/useGigSearch';
import { gigsForHomeWorkGroup } from '../src/lib/homeWorkDiscovery';

test('popular suggestions count each published service once and merge equivalent tags', () => {
  const gigs = [
    { tags: ['Translation', 'translation', 'Logo'] },
    { tags: [' translation ', 'Video'] },
  ] as SearchGigResult[];
  assert.deepEqual(popularServiceTags(gigs, 2), [
    { label: 'Translation', count: 2 },
    { label: 'Logo', count: 1 },
  ]);
});

test('no published gigs means no invented trending suggestions', () => {
  assert.deepEqual(popularServiceTags([]), []);
});

test('work categories only show gigs from the selected skill family', () => {
  const gigs = [
    { id: 'web', category: 'web-development' },
    { id: 'app', category: 'app-development' },
    { id: 'logo', category: 'logo-design' },
  ] as SearchGigResult[];
  assert.deepEqual(gigsForHomeWorkGroup(gigs, 'web-apps').map((gig) => gig.id), ['web', 'app']);
  assert.deepEqual(gigsForHomeWorkGroup(gigs, 'design').map((gig) => gig.id), ['logo']);
});

test('all services keeps real published gigs without fabricating category results', () => {
  const gigs = [{ id: 'real', category: 'translation' }] as SearchGigResult[];
  assert.deepEqual(gigsForHomeWorkGroup(gigs, 'all').map((gig) => gig.id), ['real']);
  assert.deepEqual(gigsForHomeWorkGroup(gigs, 'audio'), []);
});