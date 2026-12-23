import { motion } from 'motion/react';
import { ShieldCheck, Users, BarChart3 } from 'lucide-react';
import { BrandEmblem, ArchitecturalSanctuaryArt } from '../components/BotanicalArt';
import ThemeSwitcher from '../components/ThemeSwitcher';

const BENEFITS = [
  {
    icon: ShieldCheck,
    title: 'Protected Authentication',
    description: 'HTTP-only JWT sessions with strict owner-level record isolation.',
  },
  {
    icon: Users,
    title: 'Structured Student Directory',
    description: 'Fast search, filters, bulk updates, sorting, and CSV exports.',
  },
  {
    icon: BarChart3,
    title: 'Live Database Analytics',
    description: 'Real-time enrollment health, course, and department metrics.',
  },
];

export default function AuthLayout({ children, kicker = 'Academic Operations Platform' }) {
  return (
    <div className="og-auth-split">
      {/* LEFT COLUMN (~54%): Brand, Headline, 3 Benefits, Subtle Architectural Art, Footer */}
      <aside className="og-auth-left">
        <div className="og-auth-left-art" aria-hidden="true">
          <ArchitecturalSanctuaryArt />
        </div>

        <header className="og-auth-left-top">
          <div className="og-brand-inline">
            <BrandEmblem size={38} variant="sidebar" />
            <div>
              <div className="og-left-brand-name">Student Management System</div>
              <div className="og-left-brand-sub">Obsidian Garden</div>
            </div>
          </div>
          <div className="og-auth-left-theme">
            <ThemeSwitcher layoutId="auth-theme-pill-mobile" compact />
          </div>
        </header>

        <motion.div
          className="og-auth-hero-copy"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="og-left-kicker">{kicker}</span>
          <h1 className="og-left-headline">
            Manage student records with clarity and calm.
          </h1>
          <p className="og-left-desc">
            A secure, MongoDB-backed workspace crafted for tracking enrollments, departments,
            and academic standing from one composed dashboard.
          </p>

          <ul className="og-benefit-list">
            {BENEFITS.map(({ icon: Icon, title, description }, index) => (
              <motion.li
                key={title}
                className="og-benefit-item"
                initial={{ opacity: 1, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.32,
                  delay: index * 0.05,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <span className="og-benefit-icon">
                  <Icon size={17} strokeWidth={1.8} />
                </span>
                <div>
                  <div className="og-benefit-title">{title}</div>
                  <div className="og-benefit-desc">{description}</div>
                </div>
              </motion.li>
            ))}
          </ul>
        </motion.div>

        <footer className="og-auth-left-footer">
          <span>© {new Date().getFullYear()} Student Management System</span>
          <span className="og-meta-dot" />
          <span>Built with React, Express &amp; MongoDB</span>
        </footer>
      </aside>

      {/* RIGHT COLUMN (~46%): Theme Control & Centered Login/Register Card */}
      <main className="og-auth-right">
        <div className="og-auth-right-top">
          <ThemeSwitcher layoutId="auth-theme-pill" compact />
        </div>

        <div className="og-auth-card-slot">
          <motion.section
            className="og-auth-card"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
          >
            {children}
          </motion.section>
        </div>

        <div className="og-auth-mobile-footer">
          © {new Date().getFullYear()} Student Management System
        </div>
      </main>
    </div>
  );
}
