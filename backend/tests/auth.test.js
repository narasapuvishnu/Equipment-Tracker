import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { clearTestDB, setupTestDB, teardownTestDB } from './setup.js';

const app = createApp();

describe('Authentication & Health API', () => {
  beforeAll(async () => {
    await setupTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
  });

  afterAll(async () => {
    await teardownTestDB();
  });

  it('GET /api/v1/health reports database connected', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
    expect(res.body.data.database.connected).toBe(true);
  });

  it('POST /api/v1/auth/register creates a user and never returns passwordHash', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'Maya Krishnan',
      email: 'maya@eyerov.com',
      password: 'StrongPassword123!',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.user.email).toBe('maya@eyerov.com');
    expect(res.body.data.user.passwordHash).toBeUndefined();
    expect(res.body.data.user.password).toBeUndefined();
  });

  it('POST /api/v1/auth/register rejects duplicate email with 409', async () => {
    await request(app).post('/api/v1/auth/register').send({
      name: 'Maya Krishnan',
      email: 'maya@eyerov.com',
      password: 'StrongPassword123!',
    });

    const dup = await request(app).post('/api/v1/auth/register').send({
      name: 'Maya Two',
      email: 'maya@eyerov.com',
      password: 'AnotherPassword123!',
    });

    expect(dup.status).toBe(409);
    expect(dup.body.success).toBe(false);
  });

  it('POST /api/v1/auth/login succeeds with valid credentials and fails with wrong password', async () => {
    await request(app).post('/api/v1/auth/register').send({
      name: 'Rohan Menon',
      email: 'rohan@eyerov.com',
      password: 'CorrectPassword1!',
    });

    const bad = await request(app).post('/api/v1/auth/login').send({
      email: 'rohan@eyerov.com',
      password: 'WrongPassword!',
    });
    expect(bad.status).toBe(401);

    const ok = await request(app).post('/api/v1/auth/login').send({
      email: 'rohan@eyerov.com',
      password: 'CorrectPassword1!',
    });
    expect(ok.status).toBe(200);
    expect(ok.body.data.token).toBeTruthy();
    expect(ok.body.data.user.passwordHash).toBeUndefined();
  });

  it('protects /api/v1/equipment and /api/v1/auth/me against unauthorized access', async () => {
    const noToken = await request(app).get('/api/v1/equipment');
    expect(noToken.status).toBe(401);

    const invalidToken = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', 'Bearer not-a-real-jwt');
    expect(invalidToken.status).toBe(401);
  });
});
