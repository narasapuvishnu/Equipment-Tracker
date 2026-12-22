import { Plus, Search, X } from 'lucide-react';
import { EQUIPMENT_STATUSES, EQUIPMENT_TYPES } from '../../utils/constants.js';

export function EquipmentToolbar({
  search,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  statusFilter,
  onStatusFilterChange,
  sortValue,
  onSortChange,
  onAddClick,
  onResetFilters,
  hasActiveFilters,
}) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="relative flex-1 sm:min-w-[220px] sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search equipment name..."
            aria-label="Search equipment by name"
            className="input-field pl-9"
          />
        </div>

        <select
          value={typeFilter}
          onChange={(e) => onTypeFilterChange(e.target.value)}
          aria-label="Filter by equipment type"
          className="input-field sm:w-48"
        >
          <option value="All">All Types</option>
          {EQUIPMENT_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => onStatusFilterChange(e.target.value)}
          aria-label="Filter by equipment status"
          className="input-field sm:w-44"
        >
          <option value="All">All Statuses</option>
          {EQUIPMENT_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        <select
          value={sortValue}
          onChange={(e) => onSortChange(e.target.value)}
          aria-label="Sort equipment"
          className="input-field sm:w-44"
        >
          <option value="updatedAt:desc">Recently Updated</option>
          <option value="updatedAt:asc">Oldest Updated</option>
          <option value="name:asc">Name (A–Z)</option>
          <option value="name:desc">Name (Z–A)</option>
        </select>

        {hasActiveFilters ? (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-navy-800"
          >
            <X className="h-3.5 w-3.5" />
            Clear
          </button>
        ) : null}
      </div>

      <button type="button" onClick={onAddClick} className="btn-primary shrink-0">
        <Plus className="h-4 w-4" />
        Add Equipment
      </button>
    </div>
  );
}
