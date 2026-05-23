import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { hasPermission } from '../utils/roles';

export const ProtectedRoute = ({ allowedRoles, requiredPage }) => {
  const { isAuthenticated, user } = useSelector((s) => s.auth);

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  if (requiredPage && !hasPermission(user?.role, requiredPage)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};
