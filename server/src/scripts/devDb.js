import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { MongoMemoryServer } from 'mongodb-memory-server';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEV_DB_PATH = path.resolve(__dirname, '../../.mongodb-data');

function findCachedMongodBinary() {
  const cacheDir = path.join(os.homedir(), '.cache', 'mongodb-binaries');
  if (!fs.existsSync(cacheDir)) return null;
  const exe = fs
    .readdirSync(cacheDir)
    .find((name) => name.startsWith('mongod-') && name.endsWith('.exe'));
  return exe ? path.join(cacheDir, exe) : null;
}

let server = null;

async function start() {
  fs.mkdirSync(DEV_DB_PATH, { recursive: true });
  const systemBinary = findCachedMongodBinary();
  const baseOpts = systemBinary ? { binary: { systemBinary } } : {};

  try {
    server = await MongoMemoryServer.create({
      ...baseOpts,
      instance: {
        port: 27017,
        dbPath: DEV_DB_PATH,
        storageEngine: 'wiredTiger',
      },
    });
    console.log(`Persistent dev MongoDB ready at ${server.getUri()}farmvision3d`);
  } catch (err) {
    console.error('Could not start persistent MongoDB on 27017:', err.message);
    process.exit(1);
  }
}

async function shutdown() {
  if (server) {
    await server.stop();
  }
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

start();
