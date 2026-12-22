import mongoose from 'mongoose';

let isConnected = false;

export async function connectDB(uri) {
  if (!uri) {
    throw new Error('MongoDB connection URI is missing.');
  }

  mongoose.set('strictQuery', true);

  mongoose.connection.on('connected', () => {
    isConnected = true;
  });

  mongoose.connection.on('disconnected', () => {
    isConnected = false;
  });

  mongoose.connection.on('error', (err) => {
    isConnected = false;
    if (process.env.NODE_ENV !== 'test') {
      console.error('[MongoDB] Connection error:', err.message);
    }
  });

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
    });
    isConnected = true;
    return mongoose.connection;
  } catch (err) {
    isConnected = false;
    throw new Error(`Failed to connect to MongoDB: ${err.message}`);
  }
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    isConnected = false;
  }
}

export function getDBStatus() {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  return {
    connected: isConnected && mongoose.connection.readyState === 1,
    state: states[mongoose.connection.readyState] || 'unknown',
    name: mongoose.connection.name || null,
  };
}
