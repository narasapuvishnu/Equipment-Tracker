import { Eye, Pencil, Trash2 } from 'lucide-react';
import { EQUIPMENT_STATUSES } from '../../utils/constants.js';
import { formatDateTime } from '../../utils/formatters.js';
import { StatusBadge } from './StatusBadge.jsx';

export function EquipmentTable({
  items,
  updatingStatusId,
  onStatusChange,
  onView,
  onEdit,
  onDelete,
}) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-navy-700/80">
        <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:bg-navy-900/60 dark:text-slate-400">
          <tr>
            <th scope="col" className="px-4 py-3">
              Equipment
            </th>
            <th scope="col" className="px-4 py-3">
              Type
            </th>
            <th scope="col" className="px-4 py-3">
              Status
            </th>
            <th scope="col" className="hidden px-4 py-3 md:table-cell">
              Last Updated
            </th>
            <th scope="col" className="px-4 py-3 text-right">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white dark:divide-navy-700/60 dark:bg-navy-850">
          {items.map((item) => {
            const isUpdating = updatingStatusId === item._id;
            return (
              <tr
                key={item._id}
                className="transition-colors hover:bg-slate-50/80 dark:hover:bg-navy-800/50"
              >
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => onView(item)}
                    className="text-left font-medium text-slate-900 hover:text-ocean-600 dark:text-slate-100 dark:hover:text-marine-400"
                  >
                    {item.name}
                  </button>
                  {item.description ? (
                    <p className="mt-0.5 max-w-xs truncate text-xs text-slate-500 dark:text-slate-400">
                      {item.description}
                    </p>
                  ) : null}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-xs font-medium text-slate-600 dark:text-slate-300">
                  {item.type}
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={item.status} />
                    <select
                      value={item.status}
                      disabled={isUpdating}
                      onChange={(e) => onStatusChange(item._id, e.target.value)}
                      aria-label={`Change status for ${item.name}`}
                      className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700 transition-colors hover:border-ocean-400 focus:border-ocean-500 disabled:opacity-50 dark:border-navy-600 dark:bg-navy-900 dark:text-slate-200"
                    >
                      {EQUIPMENT_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>
                </td>
                <td className="hidden whitespace-nowrap px-4 py-3 text-xs text-slate-500 dark:text-slate-400 md:table-cell">
                  {formatDateTime(item.updatedAt)}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onView(item)}
                      title="View details"
                      aria-label={`View details for ${item.name}`}
                      className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-ocean-600 dark:text-slate-400 dark:hover:bg-navy-700 dark:hover:text-marine-400"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(item)}
                      title="Edit equipment"
                      aria-label={`Edit ${item.name}`}
                      className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-ocean-600 dark:text-slate-400 dark:hover:bg-navy-700 dark:hover:text-ocean-400"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(item)}
                      title="Delete equipment"
                      aria-label={`Delete ${item.name}`}
                      className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
