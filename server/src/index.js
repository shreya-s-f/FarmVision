import dns from 'dns';
import { createApp } from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { env } from './config/env.js';

// Avoid Windows IPv6 timeout issues when calling Open-Meteo / Gemini APIs
dns.setDefaultResultOrder('ipv4first');

let server;

async function start() {
  await connectDB();
  const app = createApp();
  server = app.listen(env.port, () => {
    console.log(`FarmVision 3D API listening on http://localhost:${env.port}`);
  });
}

async function shutdown() {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDB();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
