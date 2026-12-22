export const EQUIPMENT_TYPES = [
  'Underwater Camera',
  'Thruster',
  'Sensor',
  'Controller',
  'Battery',
  'Sonar',
  'Communication Module',
  'Other',
];

export const EQUIPMENT_STATUSES = [
  'Active',
  'Inactive',
  'Under Maintenance',
  'Faulty',
];

export const SOCKET_EVENTS = {
  CREATED: 'equipment:created',
  UPDATED: 'equipment:updated',
  STATUS_CHANGED: 'equipment:statusChanged',
  DELETED: 'equipment:deleted',
};

export const ACTIVITY_ACTIONS = {
  CREATED: 'CREATED',
  UPDATED: 'UPDATED',
  STATUS_CHANGED: 'STATUS_CHANGED',
  DELETED: 'DELETED',
};

export const SORT_FIELDS = {
  name: 'name',
  updatedAt: 'updatedAt',
  createdAt: 'createdAt',
};
