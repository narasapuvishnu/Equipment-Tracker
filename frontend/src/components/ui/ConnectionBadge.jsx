import { Wifi, WifiOff, RefreshCw } from 'lucide-react';

export function ConnectionBadge({ state }) {
  if (state === 'connected') {
    return (
      <span
        className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-700 dark:border-teal-500/30 dark:bg-teal-500/10 dark:text-teal-300"
        title="Real-time WebSocket connection active"
      >
        <span className="h-2 w-2 rounded-full bg-teal-500" />
        <Wifi className="h-3.5 w-3.5" />
        Live
      </span>
    );
  }

  if (state === 'reconnecting') {
    return (
      <span
        className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300"
        title="Attempting to reconnect to real-time updates"
      >
        <RefreshCw className="h-3.5 w-3.5 animate-spin" />
        Reconnecting
      </span>
    );
  }

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
      title="Real-time connection unavailable"
    >
      <WifiOff className="h-3.5 w-3.5" />
      Disconnected
    </span>
  );
}
