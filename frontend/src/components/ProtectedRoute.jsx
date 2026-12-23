import { Navigate, useLocation } from 'react-router-dom';
import { Loader2, GraduationCap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 14,
          background: 'var(--bg-app)',
          color: 'var(--text-secondary)',
        }}
      >
        <div className="brand-icon" style={{ width: 52, height: 52, borderRadius: 16 }}>
          <GraduationCap size={26} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.92rem', fontWeight: 600 }}>
          <Loader2 size={17} className="spin" />
          Verifying your session…
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

