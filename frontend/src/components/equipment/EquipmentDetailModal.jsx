import { X } from 'lucide-react';
import { formatDateTime } from '../../utils/formatters.js';
import { StatusBadge } from './StatusBadge.jsx';

export function EquipmentDetailModal({ equipment, onClose, onEdit }) {
  if (!equipment) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="equipment-detail-title"
    >
      <div className="card w-full max-w-lg p-6">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2
              id="equipment-detail-title"
              className="text-lg font-semibold text-slate-900 dark:text-white"
            >
              {equipment.name}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {equipment.type}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details dialog"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-navy-700 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3.5 py-2.5 dark:bg-navy-900">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Current Status
            </span>
            <StatusBadge status={equipment.status} />
          </div>

          <div>
            <h3 className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Description
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
              {equipment.description || 'No description provided for this equipment.'}
            </p>
          </div>

          <dl className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 text-xs dark:border-navy-700 sm:grid-cols-2">
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Equipment ID</dt>
              <dd className="mt-0.5 font-mono text-slate-800 dark:text-slate-200">
                {equipment._id}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Updated By</dt>
              <dd className="mt-0.5 font-medium text-slate-800 dark:text-slate-200">
                {equipment.updatedBy?.name || 'System'}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Created At</dt>
              <dd className="mt-0.5 text-slate-800 dark:text-slate-200">
                {formatDateTime(equipment.createdAt)}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Last Updated</dt>
              <dd className="mt-0.5 text-slate-800 dark:text-slate-200">
                {formatDateTime(equipment.updatedAt)}
              </dd>
            </div>
          </dl>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onEdit(equipment);
            }}
            className="btn-primary"
          >
            Edit Equipment
          </button>
        </div>
      </div>
    </div>
  );
}
