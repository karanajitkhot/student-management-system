import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, Compass } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        background: 'var(--bg-app)',
      }}
    >
      <motion.div
        className="card"
        style={{ maxWidth: 460, width: '100%', padding: '44px 32px', textAlign: 'center' }}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div
          className="state-icon"
          style={{ margin: '0 auto 18px', width: 64, height: 64, borderRadius: 20 }}
        >
          <Compass size={32} />
        </div>
        <h1 style={{ fontSize: '2.4rem', fontWeight: 800, color: 'var(--primary)', marginBottom: 8 }}>
          404
        </h1>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 10 }}>Page Not Found</h2>
        <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', marginBottom: 26 }}>
          The page you&apos;re looking for doesn&apos;t exist or may have been moved.
        </p>
        <Link to="/dashboard" className="btn btn-primary">
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>
      </motion.div>
    </div>
  );
}

