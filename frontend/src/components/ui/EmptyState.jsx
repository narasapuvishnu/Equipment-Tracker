import { PackageOpen } from 'lucide-react';

export function EmptyState({
  icon: Icon = PackageOpen,
  title = 'No equipment found',
  description = 'Try adjusting your search or filter criteria, or add a new equipment item.',
  action = null,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-12 text-center dark:border-navy-600 dark:bg-navy-900/40">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-ocean-50 text-ocean-600 dark:bg-navy-800 dark:text-marine-400">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
