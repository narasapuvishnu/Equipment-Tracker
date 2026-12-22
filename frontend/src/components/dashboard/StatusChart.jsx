import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { STATUS_META } from '../../utils/constants.js';

export function StatusChart({ stats }) {
  const data = [
    { name: 'Active', value: stats.active ?? 0, color: STATUS_META.Active.color },
    { name: 'Inactive', value: stats.inactive ?? 0, color: STATUS_META.Inactive.color },
    {
      name: 'Under Maintenance',
      value: stats.underMaintenance ?? 0,
      color: STATUS_META['Under Maintenance'].color,
    },
    { name: 'Faulty', value: stats.faulty ?? 0, color: STATUS_META.Faulty.color },
  ];

  const total = stats.total ?? 0;
  const nonZeroData = data.filter((d) => d.value > 0);

  return (
    <div className="card flex h-full flex-col p-5">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Status Distribution
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Live breakdown across {total} unit{total === 1 ? '' : 's'}
          </p>
        </div>
      </div>

      {total === 0 ? (
        <div className="flex flex-1 items-center justify-center py-10 text-sm text-slate-400 dark:text-slate-500">
          Add equipment to view status distribution.
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center gap-4 sm:flex-row">
          <div className="h-44 w-full sm:w-44 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={nonZeroData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={48}
                  outerRadius={72}
                  paddingAngle={2}
                  stroke="none"
                >
                  {nonZeroData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: '0.5rem',
                    border: '1px solid #cbd5e1',
                    fontSize: '0.75rem',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid w-full flex-1 grid-cols-1 gap-2.5">
            {data.map((entry) => {
              const pct = total > 0 ? Math.round((entry.value / total) * 100) : 0;
              return (
                <div key={entry.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: entry.color }}
                      />
                      {entry.name}
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {entry.value}{' '}
                      <span className="font-normal text-slate-400">({pct}%)</span>
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-navy-800">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${pct}%`, backgroundColor: entry.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
