import { createContext, useCallback, useContext, useRef, useState } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const idCounter = useRef(0);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const addToast = useCallback(
    (message, type = 'info', { title = '', duration = 4000 } = {}) => {
      idCounter.current += 1;
      const id = `toast-${idCounter.current}`;

      setToasts((prev) => {
        const next = [...prev, { id, message, type, title }];
        return next.slice(-5);
      });

      if (duration > 0) {
        window.setTimeout(() => {
          removeToast(id);
        }, duration);
      }

      return id;
    },
    [removeToast]
  );

  const toast = {
    success: (message, opts) => addToast(message, 'success', opts),
    error: (message, opts) => addToast(message, 'error', { duration: 5500, ...opts }),
    info: (message, opts) => addToast(message, 'info', opts),
    warning: (message, opts) => addToast(message, 'warning', opts),
  };

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast, toast }}>
      {children}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within a ToastProvider');
  return ctx;
}
