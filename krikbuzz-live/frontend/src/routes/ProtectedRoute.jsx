import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function ProtectedRoute({ allowedRoles, children }) {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="arena-bg flex min-h-screen items-center justify-center">
        <div className="arena-card flex flex-col items-center gap-3 rounded-2xl px-8 py-6">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#B9A0FF] border-t-[#45F5B5]" />
          <p className="text-sm font-medium">Verifying Midnight Arena session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
