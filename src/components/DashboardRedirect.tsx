import { Navigate, useLocation } from 'react-router-dom';

/** Keep conversation IDs and navigation state when retiring standalone pages. */
export default function DashboardRedirect({ role, section }: { role: 'buyer' | 'freelancer'; section: string }) {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  params.set('section', section);
  return <Navigate to={`/${role}/dashboard?${params}`} state={location.state} replace />;
}