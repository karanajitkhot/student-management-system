import { motion } from 'motion/react';
import { BrandEmblem, ArchitecturalSanctuaryArt, TopographicBackdrop } from '../components/BotanicalArt';
import ThemeSwitcher from '../components/ThemeSwitcher';
import { useTheme } from '../context/ThemeContext';

export default function AuthLayout({ children, kicker = 'Academic Registry' }) {
  const { isDark } = useTheme();

  return (
    <div className="og-auth-stage">
      <TopographicBackdrop />
      <div className="og-auth-ambient og-auth-ambient-1" aria-hidden="true" />
      <div className="og-auth-ambient og-auth-ambient-2" aria-hidden="true" />

      {/* Top Architectural Header Bar */}
      <header className="og-auth-topbar">
        <div className="og-brand-inline">
          <BrandEmblem size={34} variant={isDark ? 'dark' : 'light'} />
          <div>
            <div className="og-brand-name">Student Management System</div>
            <div className="og-brand-sub">Obsidian Garden · Academic Suite</div>
          </div>
        </div>

        <ThemeSwitcher layoutId="auth-theme-pill" compact />
      </header>

      {/* Main Centered Architectural Folio Composition */}
      <main className="og-auth-main">
        <div className="og-auth-folio">
          {/* Left: Arched Botanical Conservatory Plate */}
          <motion.section
            className="og-auth-sanctuary"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Brand emblem and overview"
          >
            <div className="og-sanctuary-arch-frame">
              <ArchitecturalSanctuaryArt />
              <div className="og-sanctuary-caption">
                <span className="og-eyebrow-rule">{kicker}</span>
                <p className="og-sanctuary-quote">
                  An ordered sanctuary for student records, enrollment analytics, and calm academic
                  administration.
                </p>
                <div className="og-sanctuary-meta">
                  <span>HTTP-Only Auth</span>
                  <span className="og-meta-dot" />
                  <span>MongoDB Atlas</span>
                  <span className="og-meta-dot" />
                  <span>Owner Scoped</span>
                </div>
              </div>
            </div>
          </motion.section>

          {/* Right: Recessed Architectural Form Surface */}
          <motion.section
            className="og-auth-form-panel"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="og-auth-form-inner">{children}</div>
          </motion.section>
        </div>
      </main>

      <footer className="og-auth-footer">
        <span>© {new Date().getFullYear()} Student Management System</span>
        <span className="og-meta-dot" />
        <span>Architectural Botanical Edition</span>
      </footer>
    </div>
  );
}
