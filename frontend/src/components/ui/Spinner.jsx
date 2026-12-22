import { Loader2 } from 'lucide-react';

export function Spinner({ size = 'md', label = 'Loading...' }) {
  const sizeClass =
    size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-8 w-8' : 'h-6 w-6';

  return (
    <div className="flex flex-col items-center justify-center gap-2 text-slate-500 dark:text-slate-400" role="status">
      <Loader2 className={`${sizeClass} animate-spin text-ocean-600 dark:text-marine-400`} />
      {label ? <span className="text-sm">{label}</span> : null}
    </div>
  );
}
