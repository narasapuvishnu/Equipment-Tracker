import ActivityLog from '../models/ActivityLog.js';

export async function recordActivity({
  action,
  equipmentId = null,
  equipmentName,
  equipmentType = '',
  previousStatus = null,
  newStatus = null,
  details = '',
  actor = null,
}) {
  const entry = await ActivityLog.create({
    action,
    equipmentId,
    equipmentName,
    equipmentType,
    previousStatus,
    newStatus,
    details,
    actorName: actor?.name || 'System',
    actorId: actor?._id || null,
  });

  return entry.toJSON();
}

export async function getRecentActivity(limit = 20) {
  const parsedLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);
  return ActivityLog.find().sort({ createdAt: -1 }).limit(parsedLimit).lean();
}
