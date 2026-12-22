import http from 'http';
import request from 'supertest';
import { io as ioClient } from 'socket.io-client';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { closeSocketIO, initSocketIO } from '../src/sockets/index.js';
import { clearTestDB, setupTestDB, teardownTestDB } from './setup.js';

function waitForEvent(socket, eventName, timeoutMs = 4000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`Timed out waiting for socket event: ${eventName}`));
    }, timeoutMs);

    socket.once(eventName, (payload) => {
      clearTimeout(timer);
      resolve(payload);
    });
  });
}

describe('Real-Time Socket.IO Synchronization', () => {
  let app;
  let httpServer;
  let baseUrl;
  let token;
  let clients = [];

  beforeAll(async () => {
    await setupTestDB();
    app = createApp();
    httpServer = http.createServer(app);
    initSocketIO(httpServer);
    await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
    const { port } = httpServer.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  beforeEach(async () => {
    await clearTestDB();
    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'Socket Operator',
      email: 'socket@eyerov.test',
      password: 'Password123!',
    });
    token = res.body.data.token;
  });

  afterAll(async () => {
    for (const c of clients) {
      c.disconnect();
    }
    clients = [];
    await closeSocketIO();
    await new Promise((resolve) => httpServer.close(resolve));
    await teardownTestDB();
  });

  function createAuthedClient(authToken = token) {
    const client = ioClient(baseUrl, {
      auth: { token: authToken },
      transports: ['websocket'],
      reconnection: false,
    });
    clients.push(client);
    return client;
  }

  it('rejects unauthenticated Socket.IO connections', async () => {
    const client = ioClient(baseUrl, {
      transports: ['websocket'],
      reconnection: false,
    });
    clients.push(client);

    const err = await waitForEvent(client, 'connect_error');
    expect(err.message.toLowerCase()).toContain('auth');
  });

  it('broadcasts created, updated, statusChanged, and deleted events to multiple clients', async () => {
    const clientA = createAuthedClient();
    const clientB = createAuthedClient();

    await Promise.all([waitForEvent(clientA, 'connect'), waitForEvent(clientB, 'connect')]);

    // 1. Create
    const createdPromiseB = waitForEvent(clientB, 'equipment:created');
    const createRes = await request(app)
      .post('/api/v1/equipment')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'CTD Sensor Pack',
        type: 'Sensor',
        status: 'Active',
      });
    expect(createRes.status).toBe(201);
    const createdPayload = await createdPromiseB;
    expect(createdPayload.equipment.name).toBe('CTD Sensor Pack');
    expect(createdPayload.stats.active).toBe(1);

    const eqId = createRes.body.data._id;

    // 2. Update
    const updatedPromiseB = waitForEvent(clientB, 'equipment:updated');
    await request(app)
      .put(`/api/v1/equipment/${eqId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ description: 'Calibrated for 120m depth' });
    const updatedPayload = await updatedPromiseB;
    expect(updatedPayload.equipment.description).toBe('Calibrated for 120m depth');

    // 3. Status Change
    const statusPromiseA = waitForEvent(clientA, 'equipment:statusChanged');
    const statusPromiseB = waitForEvent(clientB, 'equipment:statusChanged');
    await request(app)
      .patch(`/api/v1/equipment/${eqId}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'Faulty' });

    const [statusA, statusB] = await Promise.all([statusPromiseA, statusPromiseB]);
    expect(statusA.previousStatus).toBe('Active');
    expect(statusA.newStatus).toBe('Faulty');
    expect(statusB.equipment.status).toBe('Faulty');
    expect(statusB.stats.faulty).toBe(1);

    // 4. Delete
    const deletePromiseB = waitForEvent(clientB, 'equipment:deleted');
    await request(app)
      .delete(`/api/v1/equipment/${eqId}`)
      .set('Authorization', `Bearer ${token}`);
    const deletePayload = await deletePromiseB;
    expect(deletePayload.equipmentId).toBe(eqId);
    expect(deletePayload.stats.total).toBe(0);
  });

  it('recovers missed state after disconnecting and reconnecting', async () => {
    const client = createAuthedClient();
    await waitForEvent(client, 'connect');

    // Simulate network drop
    client.disconnect();

    // Update happens while client is offline
    const createRes = await request(app)
      .post('/api/v1/equipment')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Offline Added Sonar',
        type: 'Sonar',
        status: 'Active',
      });
    expect(createRes.status).toBe(201);

    // Reconnect and verify authoritative API sync recovers the missed item
    client.connect();
    await waitForEvent(client, 'connect');

    const syncRes = await request(app)
      .get('/api/v1/equipment')
      .set('Authorization', `Bearer ${token}`);
    expect(syncRes.status).toBe(200);
    expect(syncRes.body.data.some((i) => i.name === 'Offline Added Sonar')).toBe(true);
  });
});
