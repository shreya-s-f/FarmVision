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

  let uri = env.mongodbUri;

  if (env.useInMemoryDb && env.nodeEnv !== 'production') {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 1500 });
      console.log(`MongoDB connected: ${uri}`);
      return mongoose.connection;
    } catch {
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      const systemBinary = findCachedMongodBinary();
      memoryServer = await MongoMemoryServer.create(
        systemBinary ? { binary: { systemBinary } } : {}
      );
      uri = memoryServer.getUri();
      console.log('Local MongoDB unavailable; started in-memory MongoDB instance.');
    }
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
