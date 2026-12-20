import { useSearchParams } from 'react-router-dom';

/** The menu, browser history and dashboard all share one selected section. */
export function useDashboardSection() {
  const [params, setParams] = useSearchParams();
  const section = params.get('section') || 'dashboard';
  const select = (next: string) => {
    setParams(current => {
      const updated = new URLSearchParams(current);
      updated.set('section', next);
      if (next !== 'help') updated.delete('tab');
      if (next !== 'messages') {
        updated.delete('c'); updated.delete('u'); updated.delete('conversation');
      }
      return updated;
    });
  };
  return [section, select] as const;
}