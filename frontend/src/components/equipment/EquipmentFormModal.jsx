import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { EQUIPMENT_STATUSES, EQUIPMENT_TYPES } from '../../utils/constants.js';

export function EquipmentFormModal({ open, initialData = null, submitting = false, onClose, onSubmit }) {
  const isEdit = Boolean(initialData?._id);

  const [form, setForm] = useState({
    name: '',
    type: EQUIPMENT_TYPES[0],
    status: EQUIPMENT_STATUSES[0],
    description: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return;
    if (initialData) {
      setForm({
        name: initialData.name || '',
        type: initialData.type || EQUIPMENT_TYPES[0],
        status: initialData.status || EQUIPMENT_STATUSES[0],
        description: initialData.description || '',
      });
    } else {
      setForm({
        name: '',
        type: EQUIPMENT_TYPES[0],
        status: EQUIPMENT_STATUSES[0],
        description: '',
      });
    }
    setErrors({});
  }, [open, initialData]);

  if (!open) return null;

  const validate = () => {
    const nextErrors = {};
    const trimmedName = form.name.trim();
    if (!trimmedName) {
      nextErrors.name = 'Equipment name is required.';
    } else if (trimmedName.length < 2) {
      nextErrors.name = 'Equipment name must be at least 2 characters.';
    } else if (trimmedName.length > 120) {
      nextErrors.name = 'Equipment name must not exceed 120 characters.';
    }

    if (!EQUIPMENT_TYPES.includes(form.type)) {
      nextErrors.type = 'Please select a valid equipment type.';
    }

    if (!EQUIPMENT_STATUSES.includes(form.status)) {
      nextErrors.status = 'Please select a valid status.';
    }

    if (form.description.length > 1000) {
      nextErrors.description = 'Description must not exceed 1000 characters.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      name: form.name.trim(),
      type: form.type,
      status: form.status,
      description: form.description.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="equipment-form-title"
    >
      <div className="card w-full max-w-lg p-6">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2
              id="equipment-form-title"
              className="text-lg font-semibold text-slate-900 dark:text-white"
            >
              {isEdit ? 'Edit Equipment' : 'Add New Equipment'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isEdit
                ? 'Update unit metadata or operational status.'
                : 'Register a new ROV hardware component in the shared inventory.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-navy-700 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="eq-name"
              className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Equipment Name <span className="text-rose-500">*</span>
            </label>
            <input
              id="eq-name"
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g., TUNA-HD Bow Camera 02"
              className="input-field"
              autoFocus
            />
            {errors.name ? (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.name}</p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="eq-type"
                className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Type <span className="text-rose-500">*</span>
              </label>
              <select
                id="eq-type"
                value={form.type}
                onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
                className="input-field"
              >
                {EQUIPMENT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              {errors.type ? (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.type}</p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="eq-status"
                className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Status <span className="text-rose-500">*</span>
              </label>
              <select
                id="eq-status"
                value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                className="input-field"
              >
                {EQUIPMENT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
              {errors.status ? (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.status}</p>
              ) : null}
            </div>
          </div>

          <div>
            <label
              htmlFor="eq-description"
              className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Description <span className="text-slate-400">(optional)</span>
            </label>
            <textarea
              id="eq-description"
              rows={3}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Operational specs, calibration notes, or deployment context..."
              className="input-field resize-none"
            />
            <div className="mt-1 flex items-center justify-between">
              {errors.description ? (
                <p className="text-xs text-rose-600 dark:text-rose-400">{errors.description}</p>
              ) : (
                <span />
              )}
              <span className="text-[11px] text-slate-400">
                {form.description.length}/1000
              </span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary" disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Equipment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
