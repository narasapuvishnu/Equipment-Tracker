import { apiRequest } from './api.js';

export async function fetchEquipment(params = {}) {
  const query = new URLSearchParams();
  if (params.search) query.set('search', params.search);
  if (params.type && params.type !== 'All') query.set('type', params.type);
  if (params.status && params.status !== 'All') query.set('status', params.status);
  if (params.sortBy) query.set('sortBy', params.sortBy);
  if (params.order) query.set('order', params.order);

  const qs = query.toString();
  const res = await apiRequest(`/equipment${qs ? `?${qs}` : ''}`);
  return {
    equipment: res.data || [],
    stats: res.meta?.stats || null,
    recentActivity: res.meta?.recentActivity || [],
    timestamp: res.meta?.timestamp || new Date().toISOString(),
  };
}

export async function fetchEquipmentById(id) {
  const res = await apiRequest(`/equipment/${id}`);
  return res.data;
}

export async function createEquipment(payload) {
  const res = await apiRequest('/equipment', {
    method: 'POST',
    body: payload,
  });
  return {
    equipment: res.data,
    stats: res.meta?.stats,
    activity: res.meta?.activity,
    timestamp: res.meta?.timestamp,
  };
}

export async function updateEquipment(id, payload) {
  const res = await apiRequest(`/equipment/${id}`, {
    method: 'PUT',
    body: payload,
  });
  return {
    equipment: res.data,
    stats: res.meta?.stats,
    activity: res.meta?.activity,
    timestamp: res.meta?.timestamp,
  };
}

export async function updateEquipmentStatus(id, status) {
  const res = await apiRequest(`/equipment/${id}/status`, {
    method: 'PATCH',
    body: { status },
  });
  return {
    equipment: res.data,
    stats: res.meta?.stats,
    activity: res.meta?.activity,
    timestamp: res.meta?.timestamp,
  };
}

export async function deleteEquipment(id) {
  const res = await apiRequest(`/equipment/${id}`, {
    method: 'DELETE',
  });
  return {
    id: res.data?.id || id,
    stats: res.meta?.stats,
    activity: res.meta?.activity,
    timestamp: res.meta?.timestamp,
  };
}

export async function fetchRecentActivity(limit = 50) {
  const res = await apiRequest(`/equipment/activity/recent?limit=${limit}`);
  return res.data || [];
}
