import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { BrandEmblem } from './BotanicalArt';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const { isDark } = useTheme();
  const location = useLocation();

  if (loading) {
    return (
      <div className="session-loader">
        <BrandEmblem size={52} variant={isDark ? 'dark' : 'light'} />
        <div className="session-loader-text">
          <Loader2 size={15} className="spin" />
          <span>Preparing your academic workspace…</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
