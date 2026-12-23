import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  GraduationCap,
  LayoutDashboard,
  Users,
  LogOut,
  Menu,
  X,
  Search,
  Moon,
  Sun,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';
import CommandPalette from '../components/CommandPalette';
import { getInitials } from '../components/helpers';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/students', label: 'Students', icon: Users },
];

const getPageTitle = (pathname) => {
  if (pathname.startsWith('/students/')) return 'Student Profile';
  if (pathname.startsWith('/students')) return 'Student Directory';
  return 'Dashboard Overview';
};

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Global Ctrl+K / Cmd+K shortcut for Command Palette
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

  return (
    <div className="app-shell">
      <div
        className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="brand-mark">
            <motion.div
              className="brand-icon"
              style={{ width: 38, height: 38 }}
              whileHover={{ rotate: [0, -8, 8, 0], scale: 1.06 }}
              transition={{ duration: 0.45 }}
            >
              <GraduationCap size={20} />
            </motion.div>
            <div>
              <div className="brand-title" style={{ fontSize: '0.94rem', color: '#ffffff' }}>
                StudentMS
              </div>
              <div className="brand-subtitle">Management System</div>
            </div>
          </div>
          <button
            type="button"
            className="btn-icon mobile-menu-btn"
            style={{
              background: 'rgba(255,255,255,0.08)',
              borderColor: 'transparent',
              color: '#ffffff',
            }}
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          <div className="sidebar-section-label">Workspace</div>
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
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
                <span className="nav-link-content">
                  <Icon size={18} />
                  <span>{label}</span>
                </span>
              </NavLink>
            );
          })}

          <div className="sidebar-section-label" style={{ marginTop: 18 }}>
            Shortcuts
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
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}>
                <Search size={17} />
                <span>Quick Search</span>
              </span>
              <kbd className="sidebar-kbd">Ctrl K</kbd>
            </span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <div className="user-mini-card">
            <div className="topbar-avatar" style={{ width: 36, height: 36, fontSize: '0.8rem' }}>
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
            <LogOut size={15} />
            {loggingOut ? 'Signing out…' : 'Sign Out'}
          </button>
        </div>
      </aside>

      <div className="main-area">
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
            <div className="topbar-title">{getPageTitle(location.pathname)}</div>
          </div>

          <div className="topbar-right">
            <button
              type="button"
              className="topbar-cmd-btn"
              onClick={() => setCommandOpen(true)}
              aria-label="Open command palette"
            >
              <Search size={15} />
              <span className="topbar-cmd-text">Search or jump to…</span>
              <kbd className="cmd-kbd">Ctrl K</kbd>
            </button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.9, rotate: 20 }}
              className="theme-toggle-btn"
              onClick={toggleTheme}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </motion.button>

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
              initial={{ opacity: 0, y: 14, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -8, filter: 'blur(2px)' }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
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
