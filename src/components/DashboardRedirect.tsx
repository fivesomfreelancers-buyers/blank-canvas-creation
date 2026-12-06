import { Navigate, useLocation } from 'react-router-dom';
import { dashboardSectionPath } from '@/lib/dashboardNavigation';

/** Keep conversation IDs and navigation state when retiring standalone pages. */
export default function DashboardRedirect({ role, section }: { role: 'buyer' | 'freelancer'; section: string }) {
  const location = useLocation();
  return <Navigate to={dashboardSectionPath(role, section, location.search)} state={location.state} replace />;
}