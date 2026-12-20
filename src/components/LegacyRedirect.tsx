import { Navigate, useLocation, useParams } from 'react-router-dom';

/** Retired page addresses keep working: old links land on the section that now owns the feature. */
export default function LegacyRedirect({ to }: { to: string | ((params: Record<string, string | undefined>) => string) }) {
  const params = useParams();
  const location = useLocation();
  const target = typeof to === 'function' ? to(params) : to;
  const extra = new URLSearchParams(location.search);
  const [path, query = ''] = target.split('?');
  const merged = new URLSearchParams(query);
  extra.forEach((value, key) => { if (!merged.has(key)) merged.set(key, value); });
  const search = merged.toString();
  return <Navigate to={`${path}${search ? `?${search}` : ''}`} state={location.state} replace />;
}
