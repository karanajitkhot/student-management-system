import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  LayoutDashboard,
  Users,
  LogOut,
  Menu,
  X,
  Search,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ThemeSwitcher from '../components/ThemeSwitcher';
import CommandPalette from '../components/CommandPalette';
import { BrandEmblem, TopographicBackdrop } from '../components/BotanicalArt';
import { getInitials } from '../components/helpers';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/students', label: 'Student Directory', icon: Users },
];

const getBreadcrumbs = (pathname) => {
  if (pathname.startsWith('/students/')) {
    return ['Workspace', 'Student Directory', 'Profile'];
  }
  if (pathname.startsWith('/students')) {
    return ['Workspace', 'Student Directory'];
  }
  return ['Workspace', 'Overview'];
};

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    const handleKey = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      toast.info('You have been signed out.', 'Signed Out');
      navigate('/login', { replace: true });
    } catch {
      toast.error('Failed to sign out cleanly. Please try again.');
    } finally {
      setLoggingOut(false);
    }
  };

  const breadcrumbs = getBreadcrumbs(location.pathname);

  return (
    <div className="app-shell">
      <div
        className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="brand-mark">
            <BrandEmblem size={36} variant="sidebar" />
            <div>
              <div className="brand-title">StudentMS</div>
              <div className="brand-subtitle">Obsidian Garden</div>
            </div>
          </div>
          <button
            type="button"
            className="btn-icon sidebar-close-btn"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          <div className="sidebar-section-label">Registry</div>
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
            const isActive =
              location.pathname === to ||
              (to === '/students' && location.pathname.startsWith('/students/'));
            return (
              <NavLink
                key={to}
                to={to}
                className={`nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active-pill"
                    className="nav-active-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="nav-link-content">
                  <Icon size={17} strokeWidth={1.8} />
                  <span>{label}</span>
                </span>
              </NavLink>
            );
          })}

          <div className="sidebar-section-label" style={{ marginTop: 22 }}>
            Utilities
          </div>
          <button
            type="button"
            className="nav-link"
            style={{ width: '100%', textAlign: 'left' }}
            onClick={() => {
              setSidebarOpen(false);
              setCommandOpen(true);
            }}
          >
            <span className="nav-link-content" style={{ width: '100%', justifyContent: 'space-between' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 11 }}>
                <Search size={16} strokeWidth={1.8} />
                <span>Quick Search</span>
              </span>
              <kbd className="sidebar-kbd">Ctrl K</kbd>
            </span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-theme-row">
            <span className="sidebar-section-label" style={{ padding: 0, margin: 0 }}>
              Appearance
            </span>
            <ThemeSwitcher layoutId="sidebar-theme-pill" compact />
          </div>

          <div className="user-mini-card">
            <div className="sidebar-avatar">
              {getInitials(user?.name || 'U')}
            </div>
            <div className="user-mini-info">
              <div className="user-mini-name">{user?.name}</div>
              <div className="user-mini-email">{user?.email}</div>
            </div>
          </div>

          <button
            type="button"
            className="sidebar-logout"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            <LogOut size={15} strokeWidth={1.8} />
            {loggingOut ? 'Signing out…' : 'Sign Out'}
          </button>
        </div>
      </aside>

      <div className="main-area">
        <TopographicBackdrop />

        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>
            <nav className="breadcrumbs" aria-label="Breadcrumb">
              {breadcrumbs.map((crumb, idx) => (
                <span key={crumb} className="breadcrumb-item">
                  {idx > 0 && <ChevronRight size={14} className="breadcrumb-sep" />}
                  <span className={idx === breadcrumbs.length - 1 ? 'current' : ''}>
                    {crumb}
                  </span>
                </span>
              ))}
            </nav>
          </div>

          <div className="topbar-right">
            <button
              type="button"
              className="topbar-cmd-btn"
              onClick={() => setCommandOpen(true)}
              aria-label="Open command palette"
            >
              <Search size={14} />
              <span className="topbar-cmd-text">Search or jump…</span>
              <kbd className="cmd-kbd">Ctrl K</kbd>
            </button>

            <div className="topbar-theme-wrap">
              <ThemeSwitcher layoutId="topbar-theme-pill" />
            </div>

            <div className="topbar-user-pill">
              <span className="topbar-avatar">{getInitials(user?.name || 'U')}</span>
              <span className="topbar-user-name">{user?.name}</span>
            </div>
          </div>
        </header>

        <main className="page-content">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <CommandPalette isOpen={commandOpen} onClose={() => setCommandOpen(false)} />
    </div>
  );
}
