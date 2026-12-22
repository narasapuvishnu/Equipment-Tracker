import http from 'http';
import env from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { createApp } from './app.js';
import { closeSocketIO, initSocketIO } from './sockets/index.js';

async function startServer() {
  try {
    await connectDB(env.mongoUri);
    console.log(`[MongoDB] Connected successfully`);

    const app = createApp();
    const httpServer = http.createServer(app);
    initSocketIO(httpServer);

    httpServer.listen(env.port, () => {
      console.log(`[Server] EyeROV Equipment Tracker API listening on port ${env.port} (${env.nodeEnv})`);
      console.log(`[Server] Health check: http://localhost:${env.port}/api/v1/health`);
    });

    const shutdown = async (signal) => {
      console.log(`\n[Server] Received ${signal}. Shutting down gracefully...`);
      try {
        await closeSocketIO();
        await new Promise((resolve) => httpServer.close(resolve));
        await disconnectDB();
        console.log('[Server] Shutdown complete.');
        process.exit(0);
      } catch (err) {
        console.error('[Server] Error during shutdown:', err.message);
        process.exit(1);
      }
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (err) {
    console.error('[Startup Error]', err.message);
    process.exit(1);
  }
}

startServer();
