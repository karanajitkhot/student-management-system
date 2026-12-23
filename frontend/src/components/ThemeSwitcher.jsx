import { motion } from 'motion/react';
import { Sun, Moon, Monitor } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const OPTIONS = [
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'dark', label: 'Dark', icon: Moon },
  { id: 'system', label: 'System', icon: Monitor },
];

export default function ThemeSwitcher({ layoutId = 'theme-pill', compact = false }) {
  const { mode, setThemeMode } = useTheme();

  return (
    <div
      className={`theme-segmented ${compact ? 'compact' : ''}`}
      role="radiogroup"
      aria-label="Select color theme"
    >
      {OPTIONS.map(({ id, label, icon: Icon }) => {
        const active = mode === id;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={`${label} theme`}
            title={`${label} mode`}
            className={`theme-seg-btn ${active ? 'active' : ''}`}
            onClick={() => setThemeMode(id)}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                className="theme-seg-pill"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              />
            )}
            <span className="theme-seg-content">
              <Icon size={14} strokeWidth={2} />
              {!compact && <span>{label}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

