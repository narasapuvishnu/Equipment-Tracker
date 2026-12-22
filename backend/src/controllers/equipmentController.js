import * as equipmentService from '../services/equipmentService.js';
import { getRecentActivity } from '../services/activityService.js';
import { emitEquipmentEvent } from '../sockets/index.js';
import { SOCKET_EVENTS } from '../utils/constants.js';
import { sendSuccess } from '../utils/response.js';

export async function listEquipment(req, res, next) {
  try {
    const { search, type, status, sortBy, order } = req.query;
    const result = await equipmentService.listEquipment({
      search,
      type,
      status,
      sortBy,
      order,
    });

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Equipment retrieved successfully.',
      data: result.equipment,
      meta: {
        count: result.equipment.length,
        stats: result.stats,
        recentActivity: result.recentActivity,
        timestamp: result.timestamp,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getEquipment(req, res, next) {
  try {
    const item = await equipmentService.getEquipmentById(req.params.id);
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Equipment retrieved successfully.',
      data: item,
    });
  } catch (err) {
    return next(err);
  }
}

export async function createEquipment(req, res, next) {
  try {
    const result = await equipmentService.createEquipment(req.validatedBody, req.user);

    // Emit only after database write succeeds
    emitEquipmentEvent(SOCKET_EVENTS.CREATED, {
      equipment: result.equipment,
      activity: result.activity,
      stats: result.stats,
      timestamp: result.timestamp,
    });

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Equipment created successfully.',
      data: result.equipment,
      meta: {
        stats: result.stats,
        activity: result.activity,
        timestamp: result.timestamp,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateEquipment(req, res, next) {
  try {
    const result = await equipmentService.updateEquipment(
      req.params.id,
      req.validatedBody,
      req.user
    );

    if (result.statusChanged) {
      emitEquipmentEvent(SOCKET_EVENTS.STATUS_CHANGED, {
        equipment: result.equipment,
        previousStatus: result.previousStatus,
        newStatus: result.equipment.status,
        activity: result.activity,
        stats: result.stats,
        timestamp: result.timestamp,
      });
    } else {
      emitEquipmentEvent(SOCKET_EVENTS.UPDATED, {
        equipment: result.equipment,
        activity: result.activity,
        stats: result.stats,
        timestamp: result.timestamp,
      });
    }

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Equipment updated successfully.',
      data: result.equipment,
      meta: {
        stats: result.stats,
        activity: result.activity,
        timestamp: result.timestamp,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateEquipmentStatus(req, res, next) {
  try {
    const result = await equipmentService.updateEquipmentStatus(
      req.params.id,
      req.validatedBody.status,
      req.user
    );

    emitEquipmentEvent(SOCKET_EVENTS.STATUS_CHANGED, {
      equipment: result.equipment,
      previousStatus: result.previousStatus,
      newStatus: result.newStatus,
      activity: result.activity,
      stats: result.stats,
      timestamp: result.timestamp,
    });

    return sendSuccess(res, {
      statusCode: 200,
      message: `Equipment status updated to ${result.newStatus}.`,
      data: result.equipment,
      meta: {
        stats: result.stats,
        activity: result.activity,
        timestamp: result.timestamp,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function deleteEquipment(req, res, next) {
  try {
    const result = await equipmentService.deleteEquipment(req.params.id, req.user);

    emitEquipmentEvent(SOCKET_EVENTS.DELETED, {
      equipmentId: result.equipmentId,
      equipmentName: result.equipmentName,
      activity: result.activity,
      stats: result.stats,
      timestamp: result.timestamp,
    });

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Equipment deleted successfully.',
      data: { id: result.equipmentId },
      meta: {
        stats: result.stats,
        activity: result.activity,
        timestamp: result.timestamp,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getActivity(req, res, next) {
  try {
    const activity = await getRecentActivity(req.query.limit || 50);
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Activity log retrieved.',
      data: activity,
    });
  } catch (err) {
    return next(err);
  }
}
