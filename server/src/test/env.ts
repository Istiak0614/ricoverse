// server/src/test/env.ts
// Import FIRST in a test file: config is read once at import, so the environment must be set
// before anything imports ../config. Values are fake — tests never touch a real database.
Object.assign(process.env, {
  NODE_ENV: 'test',
  DATABASE_URL: process.env.DATABASE_URL ?? 'mongodb://127.0.0.1:27017/ricoverse-test',
  JWT_ACCESS_SECRET: 'test-access-secret-'.padEnd(40, 'a'),
  JWT_REFRESH_SECRET: 'test-refresh-secret-'.padEnd(40, 'b'),
  SSLCOMMERZ_STORE_ID: 'fake',
  SSLCOMMERZ_STORE_PASSWORD: 'fake',
});
