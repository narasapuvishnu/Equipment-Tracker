import { AlertTriangle } from 'lucide-react';

export function DeleteConfirmModal({ equipment, deleting = false, onCancel, onConfirm }) {
  if (!equipment) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-confirm-title"
    >
      <div className="card w-full max-w-md p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h2
              id="delete-confirm-title"
              className="text-base font-semibold text-slate-900 dark:text-white"
            >
              Delete Equipment
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Are you sure you want to remove{' '}
              <span className="font-semibold text-slate-900 dark:text-white">
                {equipment.name}
              </span>
              ? This action immediately removes it from all connected dashboards.
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={deleting}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={deleting}
            className="btn-danger"
          >
            {deleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}
