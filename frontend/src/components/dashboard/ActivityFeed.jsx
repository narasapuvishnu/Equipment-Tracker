import { ArrowLeftRight, Pencil, PlusCircle, Trash2 } from 'lucide-react';
import { formatRelativeTime } from '../../utils/formatters.js';

const ACTION_META = {
  CREATED: {
    icon: PlusCircle,
    color: 'text-teal-600 bg-teal-50 dark:bg-teal-500/10 dark:text-teal-400',
  },
  UPDATED: {
    icon: Pencil,
    color: 'text-ocean-600 bg-ocean-50 dark:bg-ocean-500/10 dark:text-ocean-400',
  },
  STATUS_CHANGED: {
    icon: ArrowLeftRight,
    color: 'text-amber-600 bg-amber-50 dark:bg-amber-500/10 dark:text-amber-400',
  },
  DELETED: {
    icon: Trash2,
    color: 'text-rose-600 bg-rose-50 dark:bg-rose-500/10 dark:text-rose-400',
  },
};

export function ActivityFeed({ activities = [], limit = 6, title = 'Recent Activity' }) {
  const items = limit ? activities.slice(0, limit) : activities;

  return (
    <div className="card flex h-full flex-col p-5">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">{title}</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Latest inventory updates across connected operators
          </p>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-1 items-center justify-center py-8 text-sm text-slate-400 dark:text-slate-500">
          No activity recorded yet.
        </div>
      ) : (
        <ul className="divide-y divide-slate-100 dark:divide-navy-700/70">
          {items.map((item) => {
            const meta = ACTION_META[item.action] || ACTION_META.UPDATED;
            const Icon = meta.icon;
            return (
              <li key={item._id} className="flex items-start gap-3 py-2.5">
                <div className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${meta.color}`}>
                  <Icon className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-slate-800 dark:text-slate-100">
                    {item.details || `${item.action} ${item.equipmentName}`}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {item.actorName || 'System'} · {formatRelativeTime(item.createdAt)}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
