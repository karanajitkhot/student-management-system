import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Search,
  LayoutDashboard,
  Users,
  Plus,
  Download,
  Moon,
  Sun,
  Monitor,
  LogOut,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';
import { studentService } from '../services/studentService';
import { getErrorMessage } from '../services/api';
import { getAvatarVariant, getInitials } from './helpers';

export default function CommandPalette({ isOpen, onClose }) {
  const navigate = useNavigate();
  const { mode, setThemeMode } = useTheme();
  const { logout } = useAuth();
  const toast = useToast();

  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 200);
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setResults([]);
      setActiveIndex(0);
      return undefined;
    }
    const timer = setTimeout(() => inputRef.current?.focus(), 40);
    return () => clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !debouncedQuery.trim()) {
      setResults([]);
      setSearching(false);
      return undefined;
    }
    let cancelled = false;
    setSearching(true);
    studentService
      .getAll({ search: debouncedQuery.trim(), limit: 5 })
      .then((res) => {
        if (!cancelled) setResults(res?.data?.students || []);
      })
      .catch(() => {
        if (!cancelled) setResults([]);
      })
      .finally(() => {
        if (!cancelled) setSearching(false);
      });
    return () => {
      cancelled = true;
    };
  }, [debouncedQuery, isOpen]);

  const actions = useMemo(
    () => [
      {
        id: 'go-dashboard',
        group: 'Navigation',
        label: 'Go to Dashboard',
        icon: LayoutDashboard,
        run: () => navigate('/dashboard'),
      },
      {
        id: 'go-students',
        group: 'Navigation',
        label: 'Open Student Directory',
        icon: Users,
        run: () => navigate('/students'),
      },
      {
        id: 'add-student',
        group: 'Actions',
        label: 'Add New Student',
        icon: Plus,
        run: () => navigate('/students?action=add'),
      },
      {
        id: 'export-csv',
        group: 'Actions',
        label: 'Export All Students to CSV',
        icon: Download,
        run: async () => {
          try {
            const fileName = await studentService.exportCsv();
            toast.success(`Downloaded ${fileName}`);
          } catch (err) {
            toast.error(getErrorMessage(err, 'CSV export failed.'));
          }
        },
      },
      {
        id: 'theme-light',
        group: 'Theme',
        label: `Theme: Light Mode${mode === 'light' ? ' (Active)' : ''}`,
        icon: Sun,
        run: () => setThemeMode('light'),
      },
      {
        id: 'theme-dark',
        group: 'Theme',
        label: `Theme: Dark Mode${mode === 'dark' ? ' (Active)' : ''}`,
        icon: Moon,
        run: () => setThemeMode('dark'),
      },
      {
        id: 'theme-system',
        group: 'Theme',
        label: `Theme: System Default${mode === 'system' ? ' (Active)' : ''}`,
        icon: Monitor,
        run: () => setThemeMode('system'),
      },
      {
        id: 'logout',
        group: 'Session',
        label: 'Sign Out',
        icon: LogOut,
        run: async () => {
          await logout();
          toast.info('You have been signed out.');
          navigate('/login', { replace: true });
        },
      },
    ],
    [mode, setThemeMode, navigate, logout, toast]
  );

  const filteredActions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (item) => item.label.toLowerCase().includes(q) || item.group.toLowerCase().includes(q)
    );
  }, [actions, query]);

  const allItems = useMemo(() => {
    const studentItems = results.map((s) => ({
      id: `student-${s._id}`,
      type: 'student',
      student: s,
      run: () => navigate(`/students/${s._id}`),
    }));
    const actionItems = filteredActions.map((a) => ({ ...a, type: 'action' }));
    return [...studentItems, ...actionItems];
  }, [results, filteredActions, navigate]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, results.length]);

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (allItems.length ? (prev + 1) % allItems.length : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => (allItems.length ? (prev - 1 + allItems.length) % allItems.length : 0));
    } else if (event.key === 'Enter' && allItems[activeIndex]) {
      event.preventDefault();
      allItems[activeIndex].run();
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="cmd-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            className="cmd-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            initial={{ opacity: 0, scale: 0.94, y: -16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -12 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            onKeyDown={handleKeyDown}
          >
            <div className="cmd-input-row">
              <Search size={18} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
              <input
                ref={inputRef}
                type="text"
                className="cmd-input"
                placeholder="Search students or run a command…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {searching && <Loader2 size={16} className="spin" style={{ color: 'var(--primary)' }} />}
              <kbd className="cmd-kbd">ESC</kbd>
            </div>

            <div className="cmd-list">
              {allItems.length === 0 ? (
                <div className="cmd-empty">No matching commands or students found.</div>
              ) : (
                <>
                  {results.length > 0 && (
                    <div className="cmd-section-title">Students</div>
                  )}
                  {allItems.map((item, idx) => {
                    const isSelected = idx === activeIndex;
                    const showActionsLabel =
                      idx === results.length && filteredActions.length > 0;

                    return (
                      <div key={item.id}>
                        {showActionsLabel && (
                          <div className="cmd-section-title">Quick Actions</div>
                        )}
                        <button
                          type="button"
                          className={`cmd-item ${isSelected ? 'selected' : ''}`}
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => {
                            item.run();
                            onClose();
                          }}
                        >
                          {item.type === 'student' ? (
                            <>
                              <div
                                className={`avatar ${getAvatarVariant(item.student.rollNumber)}`}
                                style={{ width: 30, height: 30, borderRadius: 9, fontSize: '0.72rem' }}
                              >
                                {getInitials(item.student.fullName)}
                              </div>
                              <div className="cmd-item-text">
                                <div className="cmd-item-label">{item.student.fullName}</div>
                                <div className="cmd-item-meta">
                                  {item.student.rollNumber} · {item.student.course} · {item.student.department}
                                </div>
                              </div>
                              <span
                                className={`badge ${item.student.status === 'Active' ? 'badge-active' : 'badge-inactive'}`}
                              >
                                {item.student.status}
                              </span>
                            </>
                          ) : (
                            <>
                              <div className="cmd-item-icon">
                                <item.icon size={16} />
                              </div>
                              <div className="cmd-item-text">
                                <div className="cmd-item-label">{item.label}</div>
                              </div>
                              <span className="cmd-item-group">{item.group}</span>
                              <ArrowRight size={14} style={{ color: 'var(--text-muted)' }} />
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </>
              )}
            </div>

            <div className="cmd-footer">
              <span><kbd className="cmd-kbd">↑↓</kbd> Navigate</span>
              <span><kbd className="cmd-kbd">↵</kbd> Select</span>
              <span><kbd className="cmd-kbd">Ctrl+K</kbd> Toggle</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

