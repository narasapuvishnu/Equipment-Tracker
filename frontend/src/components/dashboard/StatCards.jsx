import {
  Activity,
  AlertOctagon,
  Boxes,
  PauseCircle,
  Wrench,
} from 'lucide-react';

export function StatCards({ stats }) {
  const cards = [
    {
      label: 'Total Equipment',
      value: stats.total ?? 0,
      icon: Boxes,
      accent: 'text-ocean-600 bg-ocean-50 dark:bg-ocean-500/10 dark:text-ocean-400',
    },
    {
      label: 'Active',
      value: stats.active ?? 0,
      icon: Activity,
      accent: 'text-teal-600 bg-teal-50 dark:bg-teal-500/10 dark:text-teal-400',
    },
    {
      label: 'Inactive',
      value: stats.inactive ?? 0,
      icon: PauseCircle,
      accent: 'text-slate-600 bg-slate-100 dark:bg-slate-500/15 dark:text-slate-300',
    },
    {
      label: 'Under Maintenance',
      value: stats.underMaintenance ?? 0,
      icon: Wrench,
      accent: 'text-amber-600 bg-amber-50 dark:bg-amber-500/10 dark:text-amber-400',
    },
    {
      label: 'Faulty',
      value: stats.faulty ?? 0,
      icon: AlertOctagon,
      accent: 'text-rose-600 bg-rose-50 dark:bg-rose-500/10 dark:text-rose-400',
    },
  ];

  return (
    <section
      aria-label="Equipment summary statistics"
      className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5"
    >
      {cards.map(({ label, value, icon: Icon, accent }) => (
        <div
          key={label}
          className="card flex flex-col justify-between p-4 transition-colors"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {label}
            </span>
            <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${accent}`}>
              <Icon className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {value}
          </p>
        </div>
      ))}
    </section>
  );
}
