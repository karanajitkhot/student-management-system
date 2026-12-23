import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const ThemeContext = createContext(null);
const STORAGE_KEY = 'sms_theme';
const VALID_MODES = new Set(['light', 'dark', 'system']);

const getSystemTheme = () => {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

const readStoredMode = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return VALID_MODES.has(saved) ? saved : 'system';
  } catch {
    return 'system';
  }
};

export function ThemeProvider({ children }) {
  const [mode, setModeState] = useState(readStoredMode);
  const [systemTheme, setSystemTheme] = useState(getSystemTheme);

  const resolvedTheme = mode === 'system' ? systemTheme : mode;

  // Listen to OS theme changes continuously (takes effect whenever mode === 'system')
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (event) => {
      setSystemTheme(event.matches ? 'dark' : 'light');
    };
    handleChange(mq);
    if (mq.addEventListener) {
      mq.addEventListener('change', handleChange);
      return () => mq.removeEventListener('change', handleChange);
    }
    mq.addListener(handleChange);
    return () => mq.removeListener(handleChange);
  }, []);

  // Apply resolved theme and persist explicit mode choice
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', resolvedTheme);
    root.setAttribute('data-theme-mode', mode);
    root.style.colorScheme = resolvedTheme;
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // Ignore storage quota / privacy errors
    }
  }, [mode, resolvedTheme]);

  const setThemeMode = useCallback((nextMode) => {
    if (VALID_MODES.has(nextMode)) {
      setModeState(nextMode);
    }
  }, []);

  const cycleTheme = useCallback(() => {
    setModeState((prev) => {
      if (prev === 'light') return 'dark';
      if (prev === 'dark') return 'system';
      return 'light';
    });
  }, []);

  const value = useMemo(
    () => ({
      mode,
      theme: resolvedTheme,
      isDark: resolvedTheme === 'dark',
      setThemeMode,
      cycleTheme,
      toggleTheme: cycleTheme,
    }),
    [mode, resolvedTheme, setThemeMode, cycleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within a ThemeProvider');
  return ctx;
}
