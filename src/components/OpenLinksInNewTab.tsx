import { useEffect } from 'react';
import { staysInCurrentTab } from '@/lib/dashboardNavigation';

/** Preserve same-tab workspace and onboarding flows, plus normal gig navigation. */
const OpenLinksInNewTab = () => {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as HTMLElement | null)?.closest('a');
      if (!a || a.hasAttribute('download')) return;
      const href = a.getAttribute('href');
      if (!href || href.startsWith('#') || /^(mailto|tel|javascript):/i.test(href)) return;
      const url = new URL(a.href, window.location.href);
      if (url.pathname === window.location.pathname && url.search === window.location.search && url.hash) return;
      if (url.origin === window.location.origin && staysInCurrentTab(url.pathname)) {
        if (a.target === '_blank') a.removeAttribute('target');
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      window.open(url.href, '_blank', 'noopener');
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);
  return null;
};

export default OpenLinksInNewTab;
