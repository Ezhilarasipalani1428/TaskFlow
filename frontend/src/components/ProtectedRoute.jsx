import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function FullPageSpinner() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f6f6f4] dark:bg-ink-950">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-ink-200 border-t-brand-600 dark:border-white/10 dark:border-t-brand-400" />
        <p className="text-[12.5px] text-ink-400">Loading your workspace…</p>
      </div>
    </div>
  );
}

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <FullPageSpinner />;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  return children;
}
