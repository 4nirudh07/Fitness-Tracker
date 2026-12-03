import { Navigate, Outlet } from 'react-router-dom';

/**
 * Guards authenticated routes by checking whether an auth token is present.
 */
function ProtectedRoute({ isAuthenticated }) {
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
}

export default ProtectedRoute;
