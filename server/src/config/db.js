import fs from 'fs';
import os from 'os';
import path from 'path';
import mongoose from 'mongoose';
import { env } from './env.js';

let memoryServer = null;

function findCachedMongodBinary() {
  const cacheDir = path.join(os.homedir(), '.cache', 'mongodb-binaries');
  if (!fs.existsSync(cacheDir)) return null;
  const exe = fs
    .readdirSync(cacheDir)
    .find((name) => name.startsWith('mongod-') && name.endsWith('.exe'));
  return exe ? path.join(cacheDir, exe) : null;
}

export async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  mongoose.set('bufferTimeoutMS', 5000);
  let uri = env.mongodbUri;

  if (env.useInMemoryDb && env.nodeEnv !== 'production') {
    if (env.nodeEnv !== 'test') {
      // Try connecting to local MongoDB (e.g. dev:db on 27017) with brief retries on cold boot
      for (let attempt = 1; attempt <= 4; attempt++) {
        try {
          await mongoose.connect(uri, { serverSelectionTimeoutMS: 1200 });
          console.log(`MongoDB connected: ${uri}`);
          return mongoose.connection;
        } catch {
          if (attempt < 4) {
            await new Promise((r) => setTimeout(r, 800));
          }
        }
      }
    }

    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const systemBinary = findCachedMongodBinary();
    const baseOpts = systemBinary ? { binary: { systemBinary } } : {};
    memoryServer = await MongoMemoryServer.create(baseOpts);
    uri = memoryServer.getUri();
    console.log('Local MongoDB unavailable; started fallback in-memory MongoDB instance.');
  }

  await mongoose.connect(uri);
  console.log(`MongoDB connected: ${uri}`);
  return mongoose.connection;
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
