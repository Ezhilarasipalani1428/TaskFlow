import http from 'node:http';
import { createApp } from './app.js';
import { env } from './config/env.js';
import { assertDatabase, closePool } from './config/db.js';
import { initSocket } from './realtime/socket.js';

async function start() {
  const app = createApp();
  const server = http.createServer(app);

  initSocket(server, env.clientUrl);

  try {
    await assertDatabase();
    console.log(`[db] connected to ${env.db.database}@${env.db.host}:${env.db.port}`);
  } catch (error) {
    console.error('[db] connection failed:', error.message);
    console.error('Check backend/.env and make sure MySQL is running.');
    process.exit(1);
  }

  server.listen(env.port, '0.0.0.0', () => {
    console.log(`[api] TaskFlow API listening on http://localhost:${env.port}`);
    console.log(`[api] environment: ${env.nodeEnv}`);
  });

  const shutdown = async (signal) => {
    console.log(`\n[api] ${signal} received, shutting down.`);
    server.close(async () => {
      await closePool();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 8000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

start();
