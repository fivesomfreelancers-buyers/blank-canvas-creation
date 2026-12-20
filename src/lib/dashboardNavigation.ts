export function dashboardSectionPath(role: 'buyer' | 'freelancer', section: string, search = '') {
  const params = new URLSearchParams(search);
  params.set('section', section);
  return `/${role}/dashboard?${params}`;
}

export function staysInCurrentTab(path: string) {
  return /^\/gig(?:\/|$)/.test(path) || /^\/(?:buyer|freelancer)\/(?:dashboard|messages|gigs)(?:\/|$)/.test(path)
    || /^\/(?:messages|inbox|register|login|complete-profile|select-role|choose-role|create-gig|edit-gig)(?:\/|$)/.test(path)
    || /^\/support\/messages(?:\/|$)/.test(path) || /^\/academy\/classroom(?:\/|$)/.test(path);
}