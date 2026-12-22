import Equipment from '../models/Equipment.js';
import { AppError } from '../utils/AppError.js';
import { ACTIVITY_ACTIONS, EQUIPMENT_STATUSES, SORT_FIELDS } from '../utils/constants.js';
import { getRecentActivity, recordActivity } from './activityService.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function getEquipmentStats() {
  const grouped = await Equipment.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
      },
    },
  ]);

  const counts = {
    total: 0,
    active: 0,
    inactive: 0,
    underMaintenance: 0,
    faulty: 0,
  };

  for (const row of grouped) {
    counts.total += row.count;
    if (row._id === 'Active') counts.active = row.count;
    else if (row._id === 'Inactive') counts.inactive = row.count;
    else if (row._id === 'Under Maintenance') counts.underMaintenance = row.count;
    else if (row._id === 'Faulty') counts.faulty = row.count;
  }

  return counts;
}

export async function listEquipment({
  search = '',
  type = '',
  status = '',
  sortBy = 'updatedAt',
  order = 'desc',
} = {}) {
  const filter = {};

  if (search && search.trim()) {
    filter.name = { $regex: escapeRegex(search.trim()), $options: 'i' };
  }

  if (type && type.trim() && type !== 'All') {
    filter.type = type.trim();
  }

  if (status && status.trim() && status !== 'All') {
    if (!EQUIPMENT_STATUSES.includes(status.trim())) {
      throw new AppError(`Invalid status filter: "${status}"`, 400);
    }
    filter.status = status.trim();
  }

  const sortField = SORT_FIELDS[sortBy] || 'updatedAt';
  const sortDirection = order === 'asc' ? 1 : -1;

  const [equipment, stats, recentActivity] = await Promise.all([
    Equipment.find(filter)
      .sort({ [sortField]: sortDirection, _id: -1 })
      .populate('updatedBy', 'name email')
      .lean(),
    getEquipmentStats(),
    getRecentActivity(15),
  ]);

  return {
    equipment,
    stats,
    recentActivity,
    timestamp: new Date().toISOString(),
  };
}

export async function getEquipmentById(id) {
  const item = await Equipment.findById(id)
    .populate('createdBy', 'name email')
    .populate('updatedBy', 'name email')
    .lean();

  if (!item) {
    throw new AppError('Equipment not found.', 404);
  }

  return item;
}

export async function createEquipment(data, actor = null) {
  const created = await Equipment.create({
    name: data.name,
    type: data.type,
    status: data.status || 'Active',
    description: data.description || '',
    createdBy: actor?._id || null,
    updatedBy: actor?._id || null,
  });

  const equipment = await Equipment.findById(created._id)
    .populate('updatedBy', 'name email')
    .lean();

  const [activity, stats] = await Promise.all([
    recordActivity({
      action: ACTIVITY_ACTIONS.CREATED,
      equipmentId: equipment._id,
      equipmentName: equipment.name,
      equipmentType: equipment.type,
      newStatus: equipment.status,
      details: `Added ${equipment.type} "${equipment.name}" as ${equipment.status}`,
      actor,
    }),
    getEquipmentStats(),
  ]);

  return {
    equipment,
    activity,
    stats,
    timestamp: new Date().toISOString(),
  };
}

export async function updateEquipment(id, data, actor = null) {
  const existing = await Equipment.findById(id);
  if (!existing) {
    throw new AppError('Equipment not found.', 404);
  }

  const previousStatus = existing.status;
  const changedFields = [];

  if (data.name !== undefined && data.name !== existing.name) {
    existing.name = data.name;
    changedFields.push('name');
  }
  if (data.type !== undefined && data.type !== existing.type) {
    existing.type = data.type;
    changedFields.push('type');
  }
  if (data.status !== undefined && data.status !== existing.status) {
    existing.status = data.status;
    changedFields.push('status');
  }
  if (data.description !== undefined && data.description !== existing.description) {
    existing.description = data.description;
    changedFields.push('description');
  }

  existing.updatedBy = actor?._id || existing.updatedBy;
  await existing.save();

  const equipment = await Equipment.findById(existing._id)
    .populate('updatedBy', 'name email')
    .lean();

  const statusChanged = previousStatus !== equipment.status;
  const details = statusChanged
    ? `Updated "${equipment.name}" (${changedFields.join(', ')}) — status changed from ${previousStatus} to ${equipment.status}`
    : `Updated "${equipment.name}"${changedFields.length ? ` (${changedFields.join(', ')})` : ''}`;

  const [activity, stats] = await Promise.all([
    recordActivity({
      action: statusChanged ? ACTIVITY_ACTIONS.STATUS_CHANGED : ACTIVITY_ACTIONS.UPDATED,
      equipmentId: equipment._id,
      equipmentName: equipment.name,
      equipmentType: equipment.type,
      previousStatus: statusChanged ? previousStatus : null,
      newStatus: equipment.status,
      details,
      actor,
    }),
    getEquipmentStats(),
  ]);

  return {
    equipment,
    activity,
    stats,
    statusChanged,
    previousStatus,
    timestamp: new Date().toISOString(),
  };
}

export async function updateEquipmentStatus(id, status, actor = null) {
  const existing = await Equipment.findById(id);
  if (!existing) {
    throw new AppError('Equipment not found.', 404);
  }

  const previousStatus = existing.status;
  existing.status = status;
  existing.updatedBy = actor?._id || existing.updatedBy;
  await existing.save();

  const equipment = await Equipment.findById(existing._id)
    .populate('updatedBy', 'name email')
    .lean();

  const [activity, stats] = await Promise.all([
    recordActivity({
      action: ACTIVITY_ACTIONS.STATUS_CHANGED,
      equipmentId: equipment._id,
      equipmentName: equipment.name,
      equipmentType: equipment.type,
      previousStatus,
      newStatus: status,
      details: `Status changed from ${previousStatus} to ${status}`,
      actor,
    }),
    getEquipmentStats(),
  ]);

  return {
    equipment,
    previousStatus,
    newStatus: status,
    activity,
    stats,
    timestamp: new Date().toISOString(),
  };
}

export async function deleteEquipment(id, actor = null) {
  const deleted = await Equipment.findByIdAndDelete(id).lean();
  if (!deleted) {
    throw new AppError('Equipment not found.', 404);
  }

  const [activity, stats] = await Promise.all([
    recordActivity({
      action: ACTIVITY_ACTIONS.DELETED,
      equipmentId: deleted._id,
      equipmentName: deleted.name,
      equipmentType: deleted.type,
      previousStatus: deleted.status,
      details: `Removed ${deleted.type} "${deleted.name}" from inventory`,
      actor,
    }),
    getEquipmentStats(),
  ]);

  return {
    equipmentId: deleted._id.toString(),
    equipmentName: deleted.name,
    activity,
    stats,
    timestamp: new Date().toISOString(),
  };
}
