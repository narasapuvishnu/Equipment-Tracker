import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { clearTestDB, setupTestDB, teardownTestDB } from './setup.js';

const app = createApp();

async function registerAndGetToken() {
  const res = await request(app).post('/api/v1/auth/register').send({
    name: 'Test Operator',
    email: 'operator@eyerov.test',
    password: 'Password123!',
  });
  return res.body.data.token;
}

describe('Equipment CRUD & Validation API', () => {
  let token;

  beforeAll(async () => {
    await setupTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
    token = await registerAndGetToken();
  });

  afterAll(async () => {
    await teardownTestDB();
  });

  it('creates, retrieves, lists, filters, and sorts equipment', async () => {
    const createA = await request(app)
      .post('/api/v1/equipment')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Alpha Camera',
        type: 'Underwater Camera',
        status: 'Active',
        description: 'Forward dome camera',
      });

    expect(createA.status).toBe(201);
    expect(createA.body.data.name).toBe('Alpha Camera');
    expect(createA.body.meta.stats.active).toBe(1);

    const createB = await request(app)
      .post('/api/v1/equipment')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Beta Sonar',
        type: 'Sonar',
        status: 'Faulty',
      });
    expect(createB.status).toBe(201);

    const getById = await request(app)
      .get(`/api/v1/equipment/${createA.body.data._id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(getById.status).toBe(200);
    expect(getById.body.data.name).toBe('Alpha Camera');

    const filtered = await request(app)
      .get('/api/v1/equipment?status=Faulty&search=Sonar')
      .set('Authorization', `Bearer ${token}`);
    expect(filtered.status).toBe(200);
    expect(filtered.body.data).toHaveLength(1);
    expect(filtered.body.data[0].name).toBe('Beta Sonar');
    expect(filtered.body.meta.stats.total).toBe(2);
    expect(filtered.body.meta.stats.faulty).toBe(1);

    const sorted = await request(app)
      .get('/api/v1/equipment?sortBy=name&order=asc')
      .set('Authorization', `Bearer ${token}`);
    expect(sorted.body.data.map((i) => i.name)).toEqual(['Alpha Camera', 'Beta Sonar']);
  });

  it('edits equipment details with PUT and updates status with PATCH', async () => {
    const created = await request(app)
      .post('/api/v1/equipment')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Port Thruster T200',
        type: 'Thruster',
        status: 'Active',
      });
    const id = created.body.data._id;

    const edited = await request(app)
      .put(`/api/v1/equipment/${id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Port Thruster T200 Rev B',
        description: 'Balanced propeller assembly',
      });
    expect(edited.status).toBe(200);
    expect(edited.body.data.name).toBe('Port Thruster T200 Rev B');
    expect(edited.body.data.description).toBe('Balanced propeller assembly');

    const patched = await request(app)
      .patch(`/api/v1/equipment/${id}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'Under Maintenance' });
    expect(patched.status).toBe(200);
    expect(patched.body.data.status).toBe('Under Maintenance');
    expect(patched.body.meta.stats.underMaintenance).toBe(1);
  });

  it('deletes equipment and returns 404 on subsequent lookup', async () => {
    const created = await request(app)
      .post('/api/v1/equipment')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Spare Battery Pack',
        type: 'Battery',
        status: 'Inactive',
      });
    const id = created.body.data._id;

    const del = await request(app)
      .delete(`/api/v1/equipment/${id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(del.status).toBe(200);
    expect(del.body.meta.stats.total).toBe(0);

    const lookup = await request(app)
      .get(`/api/v1/equipment/${id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(lookup.status).toBe(404);
  });

  it('rejects invalid input and malformed MongoDB ObjectIds', async () => {
    const badCreate = await request(app)
      .post('/api/v1/equipment')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'A',
        type: 'InvalidType',
        status: 'Broken',
      });
    expect(badCreate.status).toBe(400);

    const badStatus = await request(app)
      .patch('/api/v1/equipment/not-an-id/status')
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'Active' });
    expect(badStatus.status).toBe(400);

    const badId = await request(app)
      .get('/api/v1/equipment/12345')
      .set('Authorization', `Bearer ${token}`);
    expect(badId.status).toBe(400);
  });
});
