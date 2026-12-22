import { useMemo, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell.jsx';
import { StatCards } from '../components/dashboard/StatCards.jsx';
import { StatusChart } from '../components/dashboard/StatusChart.jsx';
import { ActivityFeed } from '../components/dashboard/ActivityFeed.jsx';
import { EquipmentToolbar } from '../components/equipment/EquipmentToolbar.jsx';
import { EquipmentTable } from '../components/equipment/EquipmentTable.jsx';
import { EquipmentFormModal } from '../components/equipment/EquipmentFormModal.jsx';
import { EquipmentDetailModal } from '../components/equipment/EquipmentDetailModal.jsx';
import { DeleteConfirmModal } from '../components/equipment/DeleteConfirmModal.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { Spinner } from '../components/ui/Spinner.jsx';
import { useEquipmentRealtime } from '../hooks/useEquipmentSocket.js';
import { useToast } from '../context/ToastContext.jsx';
import {
  createEquipment,
  deleteEquipment,
  updateEquipment,
  updateEquipmentStatus,
} from '../services/equipmentService.js';
import { sortEquipmentList } from '../utils/formatters.js';

export function WorkspacePage({ view = 'dashboard' }) {
  const { toast } = useToast();
  const {
    equipment,
    stats,
    recentActivity,
    lastUpdated,
    loading,
    error,
    connectionState,
    refresh,
    applyLocalMutation,
  } = useEquipmentRealtime();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortValue, setSortValue] = useState('updatedAt:desc');

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [viewingItem, setViewingItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);

  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [updatingStatusId, setUpdatingStatusId] = useState(null);

  const hasActiveFilters =
    search.trim() !== '' || typeFilter !== 'All' || statusFilter !== 'All';

  const filteredEquipment = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = equipment.filter((item) => {
      if (query && !item.name.toLowerCase().includes(query)) return false;
      if (typeFilter !== 'All' && item.type !== typeFilter) return false;
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      return true;
    });

    const [sortBy, order] = sortValue.split(':');
    return sortEquipmentList(filtered, sortBy, order);
  }, [equipment, search, typeFilter, statusFilter, sortValue]);

  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setFormModalOpen(true);
  };

  const handleResetFilters = () => {
    setSearch('');
    setTypeFilter('All');
    setStatusFilter('All');
  };

  const handleFormSubmit = async (payload) => {
    setSubmitting(true);
    try {
      if (editingItem?._id) {
        const result = await updateEquipment(editingItem._id, payload);
        applyLocalMutation('upsert', result);
        if (connectionState !== 'connected') {
          toast.success(`Updated "${payload.name}"`);
        }
      } else {
        const result = await createEquipment(payload);
        applyLocalMutation('upsert', result);
        if (connectionState !== 'connected') {
          toast.success(`Added "${payload.name}"`);
        }
      }
      setFormModalOpen(false);
      setEditingItem(null);
    } catch (err) {
      toast.error(err.message || 'Failed to save equipment.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (id, nextStatus) => {
    setUpdatingStatusId(id);
    try {
      const result = await updateEquipmentStatus(id, nextStatus);
      applyLocalMutation('upsert', result);
      if (connectionState !== 'connected') {
        toast.info(`Status updated to ${nextStatus}.`);
      }
    } catch (err) {
      toast.error(err.message || 'Failed to update equipment status.');
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingItem) return;
    setDeleting(true);
    try {
      const result = await deleteEquipment(deletingItem._id);
      applyLocalMutation('delete', result);
      if (connectionState !== 'connected') {
        toast.warning(`Removed "${deletingItem.name}"`);
      }
      setDeletingItem(null);
    } catch (err) {
      toast.error(err.message || 'Failed to delete equipment.');
    } finally {
      setDeleting(false);
    }
  };

  const pageTitle =
    view === 'equipment'
      ? 'Equipment Inventory'
      : view === 'activity'
      ? 'Activity Log'
      : 'Monitoring Dashboard';

  const renderEquipmentSection = () => (
    <section className="card p-4 sm:p-5" aria-label="Equipment inventory management">
      <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Equipment Inventory
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Showing {filteredEquipment.length} of {equipment.length} total item
            {equipment.length === 1 ? '' : 's'}
          </p>
        </div>
      </div>

      <EquipmentToolbar
        search={search}
        onSearchChange={setSearch}
        typeFilter={typeFilter}
        onTypeFilterChange={setTypeFilter}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        sortValue={sortValue}
        onSortChange={setSortValue}
        onAddClick={handleOpenAdd}
        onResetFilters={handleResetFilters}
        hasActiveFilters={hasActiveFilters}
      />

      <div className="mt-4">
        {loading ? (
          <div className="py-12">
            <Spinner label="Loading equipment inventory..." />
          </div>
        ) : filteredEquipment.length === 0 ? (
          <EmptyState
            title={hasActiveFilters ? 'No matching equipment' : 'No equipment registered yet'}
            description={
              hasActiveFilters
                ? 'No units matched your current search or filter settings.'
                : 'Add your first underwater camera, thruster, sonar, or sensor to start tracking.'
            }
            action={
              hasActiveFilters ? (
                <button type="button" onClick={handleResetFilters} className="btn-secondary">
                  Clear Filters
                </button>
              ) : (
                <button type="button" onClick={handleOpenAdd} className="btn-primary">
                  Add Equipment
                </button>
              )
            }
          />
        ) : (
          <EquipmentTable
            items={filteredEquipment}
            updatingStatusId={updatingStatusId}
            onStatusChange={handleStatusChange}
            onView={setViewingItem}
            onEdit={handleOpenEdit}
            onDelete={setDeletingItem}
          />
        )}
      </div>
    </section>
  );

  return (
    <AppShell
      title={pageTitle}
      connectionState={connectionState}
      lastUpdated={lastUpdated}
      onRefresh={refresh}
    >
      <div className="space-y-6">
        {error ? (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
          >
            <span className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </span>
            <button type="button" onClick={refresh} className="font-medium underline">
              Retry
            </button>
          </div>
        ) : null}

        {view === 'dashboard' ? (
          <>
            <StatCards stats={stats} />
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
              <div className="xl:col-span-7">
                <StatusChart stats={stats} />
              </div>
              <div className="xl:col-span-5">
                <ActivityFeed activities={recentActivity} limit={5} />
              </div>
            </div>
            {renderEquipmentSection()}
          </>
        ) : null}

        {view === 'equipment' ? renderEquipmentSection() : null}

        {view === 'activity' ? (
          <ActivityFeed
            activities={recentActivity}
            limit={20}
            title="Full Equipment Activity Stream"
          />
        ) : null}
      </div>

      <EquipmentFormModal
        open={formModalOpen}
        initialData={editingItem}
        submitting={submitting}
        onClose={() => {
          setFormModalOpen(false);
          setEditingItem(null);
        }}
        onSubmit={handleFormSubmit}
      />

      <EquipmentDetailModal
        equipment={viewingItem}
        onClose={() => setViewingItem(null)}
        onEdit={handleOpenEdit}
      />

      <DeleteConfirmModal
        equipment={deletingItem}
        deleting={deleting}
        onCancel={() => setDeletingItem(null)}
        onConfirm={handleDeleteConfirm}
      />
    </AppShell>
  );
}
