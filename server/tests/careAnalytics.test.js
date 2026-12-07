import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { User } from '../src/models/User.js';
import { CareSchedule } from '../src/models/CareSchedule.js';
import { CareLog } from '../src/models/CareLog.js';
import { GrowthRecord } from '../src/models/GrowthRecord.js';

describe('Care Planner & Growth Analytics API Modules 7 & 8', () => {
  let app;
  let token;

  beforeAll(async () => {
    await connectDB();
    await Promise.all([
      User.deleteMany({}),
      CareSchedule.deleteMany({}),
      CareLog.deleteMany({}),
      GrowthRecord.deleteMany({}),
    ]);
    app = createApp();
    const reg = await request(app).post('/api/auth/register').send({
      fullName: 'Planner Tester',
      email: 'planner@farmvision.test',
      password: 'Password123',
    });
    token = reg.body.token;
  });

  afterAll(async () => {
    await Promise.all([
      User.deleteMany({}),
      CareSchedule.deleteMany({}),
      CareLog.deleteMany({}),
      GrowthRecord.deleteMany({}),
    ]);
    await disconnectDB();
  });

  it('creates, completes care schedules and records real growth measurements', async () => {
    const schedRes = await request(app)
      .post('/api/care/schedules')
      .set('Authorization', `Bearer ${token}`)
      .send({
        targetName: 'Jasmine Pot',
        taskType: 'fertilizing',
        title: 'Apply organic compost tea',
        frequencyDays: 7,
      });
    expect(schedRes.status).toBe(201);
    const schedId = schedRes.body.schedule._id;

    const completeRes = await request(app)
      .post(`/api/care/schedules/${schedId}/complete`)
      .set('Authorization', `Bearer ${token}`)
      .send({ notes: 'Applied 200ml diluted compost tea' });
    expect(completeRes.status).toBe(200);
    expect(completeRes.body.log.taskType).toBe('fertilizing');

    const updateRes = await request(app)
      .put(`/api/care/schedules/${schedId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ frequencyDays: 10, title: 'Updated compost reminder' });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.schedule.frequencyDays).toBe(10);

    const syncRes = await request(app)
      .post('/api/care/sync-plants')
      .set('Authorization', `Bearer ${token}`)
      .send({ mode: 'home_garden' });
    expect(syncRes.status).toBe(200);
    expect(syncRes.body.createdCount).toBe(0);

    const growthRes = await request(app)
      .post('/api/analytics/records')
      .set('Authorization', `Bearer ${token}`)
      .send({
        targetName: 'Jasmine Pot',
        heightCm: 34,
        leafCount: 28,
        healthScore: 90,
        stage: 'budding',
      });
    expect(growthRes.status).toBe(201);

    const analyticsRes = await request(app)
      .get('/api/analytics?range=weekly')
      .set('Authorization', `Bearer ${token}`);
    expect(analyticsRes.status).toBe(200);
    expect(analyticsRes.body.summary.totalRecords).toBe(1);
    expect(analyticsRes.body.summary.completedCareTasks).toBe(1);
  });
});
