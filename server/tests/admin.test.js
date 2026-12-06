import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { User } from '../src/models/User.js';
import { PlantKnowledge } from '../src/models/PlantKnowledge.js';
import { Notification } from '../src/models/Notification.js';

describe('Admin Console API Module 13', () => {
  let app;
  let userToken;
  let adminToken;
  let regularUserId;

  beforeAll(async () => {
    await connectDB();
    await Promise.all([
      User.deleteMany({}),
      PlantKnowledge.deleteMany({}),
      Notification.deleteMany({}),
    ]);
    app = createApp();

    const u = await request(app).post('/api/auth/register').send({
      fullName: 'Standard Grower',
      email: 'grower@farmvision.test',
      password: 'Password123',
    });
    userToken = u.body.token;
    regularUserId = u.body.user._id;

    const adm = await request(app).post('/api/auth/register').send({
      fullName: 'Admin User',
      email: 'admin@farmvision.test',
      password: 'Password123',
    });
    await User.findByIdAndUpdate(adm.body.user._id, { role: 'admin' });
    const loginAdm = await request(app).post('/api/auth/login').send({
      email: 'admin@farmvision.test',
      password: 'Password123',
    });
    adminToken = loginAdm.body.token;
  });

  afterAll(async () => {
    await Promise.all([
      User.deleteMany({}),
      PlantKnowledge.deleteMany({}),
      Notification.deleteMany({}),
    ]);
    await disconnectDB();
  });

  it('blocks non-admin access and enables admin stats, user management, knowledge CMS, and broadcast', async () => {
    const forbidden = await request(app)
      .get('/api/admin/overview')
      .set('Authorization', `Bearer ${userToken}`);
    expect(forbidden.status).toBe(403);

    const overview = await request(app)
      .get('/api/admin/overview')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(overview.status).toBe(200);
    expect(overview.body.stats.totalUsers).toBe(2);

    const toggle = await request(app)
      .patch(`/api/admin/users/${regularUserId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isActive: false });
    expect(toggle.status).toBe(200);
    expect(toggle.body.user.isActive).toBe(false);

    const art = await request(app)
      .post('/api/admin/knowledge')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Mulching Citrus Trees',
        category: 'organic_gardening',
        summary: 'Retain moisture around citrus roots',
        content: 'Apply 5 cm of organic bark mulch keeping clear of the trunk.',
      });
    expect(art.status).toBe(201);

    const broadcast = await request(app)
      .post('/api/admin/notifications/broadcast')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'Monsoon Tip', message: 'Check pot drainage trays today.' });
    expect(broadcast.status).toBe(201);
    expect(broadcast.body.deliveredCount).toBe(1);
  });
});
