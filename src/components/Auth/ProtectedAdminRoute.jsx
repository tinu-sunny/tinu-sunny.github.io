import { Navigate, useLocation } from 'react-router-dom';
import { Loader2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/useAuth';

export const ProtectedAdminRoute = ({ children }) => {
  const { isAuthenticated, isCheckingAuth } = useAuth();
  const location = useLocation();

  if (isCheckingAuth) {
    return (
      <main className="min-h-screen pt-28 pb-24 px-4 flex items-center justify-center">
        <div className="glass-panel rounded-2xl border border-cyan-500/30 px-6 py-5 flex items-center gap-3 text-cyan-300 font-mono text-xs uppercase tracking-wider">
          <ShieldCheck className="w-4 h-4 text-cyan-400" />
          <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
          <span>Verifying admin session...</span>
        </div>
      </main>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  return children;
};
