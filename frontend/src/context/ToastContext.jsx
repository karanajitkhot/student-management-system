import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

const ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

const TITLES = {
  success: 'Success',
  error: 'Error',
  info: 'Notice',
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const idCounter = useRef(0);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (type, message, title, duration = 4200) => {
      const id = ++idCounter.current;
      setToasts((prev) => [
        ...prev.slice(-3),
        { id, type, message, title: title || TITLES[type] || 'Notice' },
      ]);
      if (duration > 0) {
        setTimeout(() => dismiss(id), duration);
      }
      return id;
    },
    [dismiss]
  );

  const value = useMemo(
    () => ({
      success: (message, title) => showToast('success', message, title),
      error: (message, title) => showToast('error', message, title, 5200),
      info: (message, title) => showToast('info', message, title),
      dismiss,
    }),
    [showToast, dismiss]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-container" aria-live="polite" aria-atomic="true">
        <AnimatePresence initial={false}>
          {toasts.map((item) => {
            const Icon = ICONS[item.type] || Info;
            return (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, x: 40, scale: 0.96 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 40, scale: 0.95 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className={`toast ${item.type}`}
                role="status"
              >
                <Icon size={19} className="toast-icon" />
                <div className="toast-content">
                  <div className="toast-title">{item.title}</div>
                  <div className="toast-message">{item.message}</div>
                </div>
                <button
                  type="button"
                  className="btn-icon"
                  style={{ width: 26, height: 26 }}
                  onClick={() => dismiss(item.id)}
                  aria-label="Dismiss notification"
                >
                  <X size={15} />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}

