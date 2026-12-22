import { useCallback, useEffect, useRef, useState } from 'react';
import { SOCKET_EVENTS } from '../utils/constants.js';
import { computeStatsFromList } from '../utils/formatters.js';
import { fetchEquipment } from '../services/equipmentService.js';
import { getSocket } from '../services/socketService.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

const EMPTY_STATS = {
  total: 0,
  active: 0,
  inactive: 0,
  underMaintenance: 0,
  faulty: 0,
};

function upsertEquipment(list, item) {
  if (!item?._id) return list;
  const idx = list.findIndex((entry) => entry._id === item._id);
  if (idx === -1) {
    return [item, ...list];
  }
  const next = [...list];
  next[idx] = item;
  return next;
}

function prependActivity(list, activity) {
  if (!activity?._id) return list;
  if (list.some((entry) => entry._id === activity._id)) {
    return list;
  }
  return [activity, ...list].slice(0, 20);
}

export function useEquipmentRealtime() {
  const { token, isAuthenticated } = useAuth();
  const { toast } = useToast();

  const [equipment, setEquipment] = useState([]);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [recentActivity, setRecentActivity] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [connectionState, setConnectionState] = useState('disconnected'); // 'connected' | 'reconnecting' | 'disconnected'

  const hasConnectedOnceRef = useRef(false);
  const toastRef = useRef(toast);
  toastRef.current = toast;

  const loadSnapshot = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const data = await fetchEquipment({ sortBy: 'updatedAt', order: 'desc' });
      // Deduplicate by _id as an extra guard
      const seen = new Set();
      const deduped = data.equipment.filter((item) => {
        if (seen.has(item._id)) return false;
        seen.add(item._id);
        return true;
      });
      setEquipment(deduped);
      setStats(data.stats || computeStatsFromList(deduped));
      setRecentActivity(data.recentActivity || []);
      setLastUpdated(data.timestamp || new Date().toISOString());
    } catch (err) {
      setError(err.message || 'Failed to load equipment inventory.');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  // Initial fetch when authenticated
  useEffect(() => {
    if (!isAuthenticated) return;
    loadSnapshot();
  }, [isAuthenticated, loadSnapshot]);

  // Socket.IO connection & real-time event handlers
  useEffect(() => {
    if (!isAuthenticated || !token) {
      setConnectionState('disconnected');
      hasConnectedOnceRef.current = false;
      return undefined;
    }

    const socket = getSocket(token);

    const handleConnect = () => {
      setConnectionState('connected');
      if (hasConnectedOnceRef.current) {
        // Re-sync after reconnection to recover any missed updates
        loadSnapshot({ silent: true });
        toastRef.current.info('Live connection restored. Inventory synchronized.', {
          title: 'Reconnected',
        });
      }
      hasConnectedOnceRef.current = true;
    };

    const handleDisconnect = () => {
      setConnectionState('disconnected');
    };

    const handleConnectError = (err) => {
      setConnectionState('disconnected');
      if (err?.message?.toLowerCase().includes('auth') || err?.message?.toLowerCase().includes('token')) {
        toastRef.current.error('Real-time authentication failed. Please sign in again.');
      }
    };

    const handleReconnectAttempt = () => {
      setConnectionState('reconnecting');
    };

    const handleCreated = (payload) => {
      setEquipment((prev) => {
        const next = upsertEquipment(prev, payload.equipment);
        setStats(payload.stats || computeStatsFromList(next));
        return next;
      });
      if (payload.activity) {
        setRecentActivity((prev) => prependActivity(prev, payload.activity));
      }
      setLastUpdated(payload.timestamp || new Date().toISOString());
      toastRef.current.success(`Added "${payload.equipment.name}"`, {
        title: 'Live Update',
      });
    };

    const handleUpdated = (payload) => {
      setEquipment((prev) => {
        const next = upsertEquipment(prev, payload.equipment);
        setStats(payload.stats || computeStatsFromList(next));
        return next;
      });
      if (payload.activity) {
        setRecentActivity((prev) => prependActivity(prev, payload.activity));
      }
      setLastUpdated(payload.timestamp || new Date().toISOString());
      toastRef.current.info(`Updated "${payload.equipment.name}"`, {
        title: 'Live Update',
      });
    };

    const handleStatusChanged = (payload) => {
      setEquipment((prev) => {
        const next = upsertEquipment(prev, payload.equipment);
        setStats(payload.stats || computeStatsFromList(next));
        return next;
      });
      if (payload.activity) {
        setRecentActivity((prev) => prependActivity(prev, payload.activity));
      }
      setLastUpdated(payload.timestamp || new Date().toISOString());
      const itemName = payload.equipment?.name || 'Equipment';
      toastRef.current.info(
        `${itemName}: ${payload.previousStatus} → ${payload.newStatus}`,
        { title: 'Status Changed' }
      );
    };

    const handleDeleted = (payload) => {
      setEquipment((prev) => {
        const next = prev.filter((item) => item._id !== payload.equipmentId);
        setStats(payload.stats || computeStatsFromList(next));
        return next;
      });
      if (payload.activity) {
        setRecentActivity((prev) => prependActivity(prev, payload.activity));
      }
      setLastUpdated(payload.timestamp || new Date().toISOString());
      toastRef.current.warning(`Removed "${payload.equipmentName || 'equipment'}"`, {
        title: 'Live Update',
      });
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('connect_error', handleConnectError);
    socket.io.on('reconnect_attempt', handleReconnectAttempt);
    socket.on(SOCKET_EVENTS.CREATED, handleCreated);
    socket.on(SOCKET_EVENTS.UPDATED, handleUpdated);
    socket.on(SOCKET_EVENTS.STATUS_CHANGED, handleStatusChanged);
    socket.on(SOCKET_EVENTS.DELETED, handleDeleted);

    if (socket.connected) {
      handleConnect();
    } else {
      socket.connect();
    }

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('connect_error', handleConnectError);
      socket.io.off('reconnect_attempt', handleReconnectAttempt);
      socket.off(SOCKET_EVENTS.CREATED, handleCreated);
      socket.off(SOCKET_EVENTS.UPDATED, handleUpdated);
      socket.off(SOCKET_EVENTS.STATUS_CHANGED, handleStatusChanged);
      socket.off(SOCKET_EVENTS.DELETED, handleDeleted);
    };
  }, [isAuthenticated, token, loadSnapshot]);

  // Apply optimistic/confirmed mutation locally without duplicating entries
  const applyLocalMutation = useCallback((type, payload) => {
    if (!payload) return;
    if (type === 'upsert') {
      setEquipment((prev) => {
        const next = upsertEquipment(prev, payload.equipment);
        setStats(payload.stats || computeStatsFromList(next));
        return next;
      });
    } else if (type === 'delete') {
      setEquipment((prev) => {
        const next = prev.filter((item) => item._id !== payload.id);
        setStats(payload.stats || computeStatsFromList(next));
        return next;
      });
    }
    if (payload.activity) {
      setRecentActivity((prev) => prependActivity(prev, payload.activity));
    }
    setLastUpdated(payload.timestamp || new Date().toISOString());
  }, []);

  return {
    equipment,
    stats,
    recentActivity,
    lastUpdated,
    loading,
    error,
    connectionState,
    refresh: () => loadSnapshot({ silent: false }),
    applyLocalMutation,
  };
}
