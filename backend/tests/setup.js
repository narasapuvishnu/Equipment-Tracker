import mongoose from 'mongoose';
import { connectDB, disconnectDB } from '../src/config/db.js';

export const TEST_MONGO_URI =
  process.env.MONGO_URI_TEST ||
  process.env.MONGO_URI ||
  'mongodb://127.0.0.1:27017/eyerov_equipment_tracker_test';

export async function setupTestDB() {
  await connectDB(TEST_MONGO_URI);
}

export async function clearTestDB() {
  if (mongoose.connection.readyState !== 1) return;
  const collections = await mongoose.connection.db.collections();
  for (const collection of collections) {
    await collection.deleteMany({});
  }
}

export async function teardownTestDB() {
  await clearTestDB();
  await disconnectDB();
}
