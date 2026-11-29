import type { SearchGigResult } from '@/hooks/useGigSearch';

export interface HomeWorkGroup {
  id: string;
  label: string;
  categorySlugs: string[];
}

export const HOME_WORK_GROUPS: HomeWorkGroup[] = [
  { id: 'all', label: 'All services', categorySlugs: [] },
  { id: 'ai-video', label: 'AI & Video', categorySlugs: ['ai-product-video', 'video-editing', 'motion-graphics'] },
  { id: 'web-apps', label: 'Web & Apps', categorySlugs: ['web-development', 'web-design', 'app-development', 'app-ui-design'] },
  { id: 'design', label: 'Design & Branding', categorySlugs: ['logo-design', 'graphic-design'] },
  { id: 'writing', label: 'Writing & Translation', categorySlugs: ['content-writing', 'translation'] },
  { id: 'business', label: 'Data & Support', categorySlugs: ['data-entry'] },
  { id: 'audio', label: 'Voice & Audio', categorySlugs: ['voice-audio'] },
];

/** Keep every selected category's published gigs together; never substitute unrelated services. */
export function gigsForHomeWorkGroup(gigs: SearchGigResult[], groupId: string) {
  const group = HOME_WORK_GROUPS.find((item) => item.id === groupId) ?? HOME_WORK_GROUPS[0];
  if (group.categorySlugs.length === 0) return gigs;
  const allowed = new Set(group.categorySlugs);
  return gigs.filter((gig) => allowed.has(gig.category));
}
