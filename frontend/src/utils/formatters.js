export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function formatTimeOnly(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(date);
}

export function formatRelativeTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  const diffSeconds = Math.round((date.getTime() - Date.now()) / 1000);
  const abs = Math.abs(diffSeconds);

  if (abs < 5) return 'Just now';
  if (abs < 60) return `${abs}s ago`;
  if (abs < 3600) return `${Math.floor(abs / 60)}m ago`;
  if (abs < 86400) return `${Math.floor(abs / 3600)}h ago`;
  return `${Math.floor(abs / 86400)}d ago`;
}

export function computeStatsFromList(equipmentList) {
  const stats = {
    total: 0,
    active: 0,
    inactive: 0,
    underMaintenance: 0,
    faulty: 0,
  };

  for (const item of equipmentList) {
    stats.total += 1;
    if (item.status === 'Active') stats.active += 1;
    else if (item.status === 'Inactive') stats.inactive += 1;
    else if (item.status === 'Under Maintenance') stats.underMaintenance += 1;
    else if (item.status === 'Faulty') stats.faulty += 1;
  }

  return stats;
}

export function sortEquipmentList(list, sortBy = 'updatedAt', order = 'desc') {
  const copy = [...list];
  const dir = order === 'asc' ? 1 : -1;

  copy.sort((a, b) => {
    if (sortBy === 'name') {
      return a.name.localeCompare(b.name) * dir;
    }
    const timeA = new Date(a[sortBy] || 0).getTime();
    const timeB = new Date(b[sortBy] || 0).getTime();
    return (timeA - timeB) * dir;
  });

  return copy;
}
