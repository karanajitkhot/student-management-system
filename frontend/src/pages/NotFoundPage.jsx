import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { BrandEmblem, TopographicBackdrop } from '../components/BotanicalArt';
import { useTheme } from '../context/ThemeContext';

export default function NotFoundPage() {
  const { isDark } = useTheme();

  return (
    <div className="session-loader" style={{ position: 'relative', overflow: 'hidden', padding: 24 }}>
      <TopographicBackdrop />
      <motion.div
        className="card notfound-folio"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
      >
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 18 }}>
          <BrandEmblem size={54} variant={isDark ? 'dark' : 'light'} />
        </div>
        <div className="notfound-code">404</div>
        <h1 className="notfound-title">Page Not Found</h1>
        <p className="notfound-copy">
          The passage you requested could not be located within this academic workspace.
        </p>
        <Link to="/dashboard" className="btn btn-primary">
          <ArrowLeft size={16} />
          Return to Dashboard
        </Link>
      </motion.div>
    </div>
  );
}
