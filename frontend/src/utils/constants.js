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

export const STATUS_META = {
  Active: {
    label: 'Active',
    color: '#0d9488',
    dotClass: 'bg-teal-500',
    badgeClass:
      'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-500/10 dark:text-teal-300 dark:border-teal-500/30',
  },
  Inactive: {
    label: 'Inactive',
    color: '#64748b',
    dotClass: 'bg-slate-400',
    badgeClass:
      'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-500/15 dark:text-slate-300 dark:border-slate-500/30',
  },
  'Under Maintenance': {
    label: 'Under Maintenance',
    color: '#d97706',
    dotClass: 'bg-amber-500',
    badgeClass:
      'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/30',
  },
  Faulty: {
    label: 'Faulty',
    color: '#dc2626',
    dotClass: 'bg-rose-500',
    badgeClass:
      'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:border-rose-500/30',
  },
};

export const SOCKET_EVENTS = {
  CREATED: 'equipment:created',
  UPDATED: 'equipment:updated',
  STATUS_CHANGED: 'equipment:statusChanged',
  DELETED: 'equipment:deleted',
};

export const STORAGE_KEYS = {
  TOKEN: 'eyerov_token',
  USER: 'eyerov_user',
  THEME: 'eyerov_theme',
};
