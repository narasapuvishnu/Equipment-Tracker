import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    testTimeout: 15000,
    hookTimeout: 15000,
    fileParallelism: false,
    env: {
      NODE_ENV: 'test',
      JWT_SECRET: 'test-jwt-secret-for-automated-suite-only',
      MONGO_URI: 'mongodb://127.0.0.1:27017/eyerov_equipment_tracker_test',
    },
  },
});
