import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { User } from '../src/models/User.js';
import { Notification } from '../src/models/Notification.js';
import { PlantKnowledge } from '../src/models/PlantKnowledge.js';
import { buildPlantCareAdvice } from '../src/services/weatherService.js';

describe('Weather, Knowledge & Notifications Modules 9-11', () => {
  let app;
  let token;
  let userId;

  beforeAll(async () => {
    await connectDB();
    await Promise.all([
      User.deleteMany({}),
      Notification.deleteMany({}),
      PlantKnowledge.deleteMany({}),
    ]);
    app = createApp();
    const reg = await request(app).post('/api/auth/register').send({
      fullName: 'Hub Tester',
      email: 'hub@farmvision.test',
      password: 'Password123',
      location: { city: 'Pune', country: 'India' },
    });
    token = reg.body.token;
    userId = reg.body.user._id;
  });

  afterAll(async () => {
    await Promise.all([
      User.deleteMany({}),
      Notification.deleteMany({}),
      PlantKnowledge.deleteMany({}),
    ]);
    await disconnectDB();
  });

  it('serves seeded knowledge hub articles with category & search filters', async () => {
    const allRes = await request(app).get('/api/knowledge');
    expect(allRes.status).toBe(200);
    expect(allRes.body.articles.length).toBeGreaterThanOrEqual(10);

    const filtered = await request(app).get('/api/knowledge?category=balcony_gardening&search=Rose');
    expect(filtered.status).toBe(200);
    expect(filtered.body.articles.length).toBe(1);
  });

  it('generates plant-care weather advice and manages notifications read state', async () => {
    const heatAdvice = buildPlantCareAdvice({
      temperatureC: 36,
      humidity: 85,
      rainMm: 8,
      windKmh: 35,
    });
    expect(heatAdvice.alerts.length).toBe(4);
    expect(heatAdvice.advice.length).toBeGreaterThan(2);

    app.locals.weatherFetcher = async (city) => ({
      location: city,
      temperatureC: 28,
      humidity: 60,
      windKmh: 12,
      rainMm: 0,
      condition: 'Clear',
      ...buildPlantCareAdvice({ temperatureC: 28, humidity: 60, rainMm: 0, windKmh: 12 }),
    });

    const wRes = await request(app)
      .get('/api/weather?city=Pune')
      .set('Authorization', `Bearer ${token}`);
    expect(wRes.status).toBe(200);
    expect(wRes.body.weather.location).toBe('Pune');

    const notif = await Notification.create({
      userId,
      type: 'watering',
      title: 'Water Rose',
      message: 'Time to water Crimson Rose',
    });

    const listRes = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${token}`);
    expect(listRes.body.unreadCount).toBe(1);

    await request(app)
      .patch(`/api/notifications/${notif._id}/read`)
      .set('Authorization', `Bearer ${token}`);

    const afterRead = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${token}`);
    expect(afterRead.body.unreadCount).toBe(0);
  });
});
