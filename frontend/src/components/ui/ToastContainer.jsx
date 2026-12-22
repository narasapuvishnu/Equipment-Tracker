import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';
import { useToast } from '../../context/ToastContext.jsx';

const STYLE_MAP = {
  success: {
    icon: CheckCircle2,
    border: 'border-teal-200 dark:border-teal-500/40',
    iconClass: 'text-teal-600 dark:text-teal-400',
  },
  error: {
    icon: AlertCircle,
    border: 'border-rose-200 dark:border-rose-500/40',
    iconClass: 'text-rose-600 dark:text-rose-400',
  },
  warning: {
    icon: AlertTriangle,
    border: 'border-amber-200 dark:border-amber-500/40',
    iconClass: 'text-amber-600 dark:text-amber-400',
  },
  info: {
    icon: Info,
    border: 'border-ocean-200 dark:border-ocean-500/40',
    iconClass: 'text-ocean-600 dark:text-ocean-400',
  },
};

export function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((t) => {
        const meta = STYLE_MAP[t.type] || STYLE_MAP.info;
        const Icon = meta.icon;
        return (
          <div
            key={t.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border bg-white p-3.5 shadow-lg dark:bg-navy-850 ${meta.border}`}
          >
            <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${meta.iconClass}`} />
            <div className="min-w-0 flex-1">
              {t.title ? (
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {t.title}
                </p>
              ) : null}
              <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
                {t.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => removeToast(t.id)}
              aria-label="Dismiss notification"
              className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-navy-700 dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
