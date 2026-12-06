import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { User } from '../src/models/User.js';
import { Garden } from '../src/models/Garden.js';
import { Plant } from '../src/models/Plant.js';
import { Farm } from '../src/models/Farm.js';
import { CropZone } from '../src/models/CropZone.js';

describe('Dashboard API Module 3', () => {
  let app;
  let token;
  let userId;

  beforeAll(async () => {
    await connectDB();
    await Promise.all([
      User.deleteMany({}),
      Garden.deleteMany({}),
      Plant.deleteMany({}),
      Farm.deleteMany({}),
      CropZone.deleteMany({}),
    ]);
    app = createApp();

    const reg = await request(app).post('/api/auth/register').send({
      fullName: 'Maya Grower',
      email: 'maya@farmvision.test',
      password: 'Password123',
      userCategory: 'both',
    });
    token = reg.body.token;
    userId = reg.body.user._id;
  });

  afterAll(async () => {
    await Promise.all([
      User.deleteMany({}),
      Garden.deleteMany({}),
      Plant.deleteMany({}),
      Farm.deleteMany({}),
      CropZone.deleteMany({}),
    ]);
    await disconnectDB();
  });

  it('returns zeroed stats for new users and real aggregated counts once records exist', async () => {
    const emptyRes = await request(app)
      .get('/api/dashboard?mode=home_garden')
      .set('Authorization', `Bearer ${token}`);
    expect(emptyRes.status).toBe(200);
    expect(emptyRes.body.stats.totalEntities).toBe(0);

    const garden = await Garden.create({ userId, name: 'Sunny Balcony' });
    await Plant.create([
      { userId, gardenId: garden._id, name: 'Rose', healthStatus: 'healthy' },
      { userId, gardenId: garden._id, name: 'Tulsi', healthStatus: 'needs_attention' },
    ]);

    const farm = await Farm.create({ userId, name: 'North Acres', areaAcres: 5 });
    await CropZone.create({
      userId,
      farmId: farm._id,
      zoneName: 'Zone A',
      cropName: 'Tomato',
      healthStatus: 'healthy',
    });

    const gardenDash = await request(app)
      .get('/api/dashboard?mode=home_garden')
      .set('Authorization', `Bearer ${token}`);
    expect(gardenDash.body.stats.totalEntities).toBe(2);
    expect(gardenDash.body.stats.healthyCount).toBe(1);
    expect(gardenDash.body.stats.attentionCount).toBe(1);

    const farmDash = await request(app)
      .get('/api/dashboard?mode=agriculture')
      .set('Authorization', `Bearer ${token}`);
    expect(farmDash.body.stats.totalEntities).toBe(1);
    expect(farmDash.body.stats.spacesCount).toBe(1);
  });
});
