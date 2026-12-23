import { motion } from 'motion/react';
import { GraduationCap, ShieldCheck, BarChart3, Users, Sparkles } from 'lucide-react';

const HIGHLIGHTS = [
  { icon: ShieldCheck, text: 'Secure HTTP-only JWT authentication & owner isolation' },
  { icon: Users, text: 'Fast student directory with search, filters & pagination' },
  { icon: BarChart3, text: 'Real-time MongoDB analytics & department insights' },
];

export default function AuthLayout({ children }) {
  return (
    <div className="auth-shell">
      <aside className="auth-hero">
        <motion.div
          className="auth-orb auth-orb-1"
          animate={{ x: [0, 24, 0], y: [0, -18, 0] }}
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="auth-orb auth-orb-2"
          animate={{ x: [0, -20, 0], y: [0, 20, 0] }}
          transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut' }}
        />

        <div className="brand-mark">
          <div className="brand-icon">
            <GraduationCap size={23} />
          </div>
          <div>
            <div className="brand-title">Student Management System</div>
            <div className="brand-subtitle">Academic Operations Platform</div>
          </div>
        </div>

        <motion.div
          className="auth-hero-content"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="auth-hero-badge">
            <Sparkles size={14} />
            Modern SaaS Workspace
          </div>
          <h1>Manage student records with clarity and speed.</h1>
          <p>
            A secure, database-backed workspace to track enrollments, courses, departments, and
            real-time academic status from one unified dashboard.
          </p>

          <div className="auth-features">
            {HIGHLIGHTS.map(({ icon: Icon, text }, idx) => (
              <motion.div
                key={text}
                className="auth-feature"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.15 + idx * 0.1 }}
              >
                <div className="auth-feature-icon">
                  <Icon size={16} />
                </div>
                <span>{text}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <div className="auth-hero-footer">
          © {new Date().getFullYear()} Student Management System · Built with React, Express &amp; MongoDB
        </div>
      </aside>

      <main className="auth-panel">
        <motion.div
          className="auth-card"
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}

