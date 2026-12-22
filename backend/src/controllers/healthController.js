import { getDBStatus } from '../config/db.js';
import { sendSuccess } from '../utils/response.js';

export function healthCheck(_req, res) {
  const db = getDBStatus();
  const isHealthy = db.connected;

  return sendSuccess(res, {
    statusCode: isHealthy ? 200 : 503,
    message: isHealthy ? 'EyeROV Equipment Tracker API is healthy.' : 'Database disconnected.',
    data: {
      status: isHealthy ? 'ok' : 'degraded',
      uptime: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
      database: db,
    },
  });
}
