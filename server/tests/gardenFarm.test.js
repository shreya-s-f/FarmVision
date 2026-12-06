import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { User } from '../src/models/User.js';
import { Garden } from '../src/models/Garden.js';
import { Plant } from '../src/models/Plant.js';
import { Farm } from '../src/models/Farm.js';
import { CropZone } from '../src/models/CropZone.js';

describe('Garden & Farm API Module 4', () => {
  let app;
  let tokenA;
  let tokenB;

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

    const a = await request(app).post('/api/auth/register').send({
      fullName: 'User A',
      email: 'usera@farmvision.test',
      password: 'Password123',
    });
    const b = await request(app).post('/api/auth/register').send({
      fullName: 'User B',
      email: 'userb@farmvision.test',
      password: 'Password123',
    });
    tokenA = a.body.token;
    tokenB = b.body.token;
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

  it('creates garden & plants, enforces user ownership, and creates farm & crop zone inspections', async () => {
    const gRes = await request(app)
      .post('/api/gardens')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ name: 'Balcony Oasis', environmentType: 'balcony' });
    expect(gRes.status).toBe(201);
    const gardenId = gRes.body.garden._id;

    const pRes = await request(app)
      .post('/api/gardens/plants')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        gardenId,
        name: 'Damask Rose',
        category: 'flowers',
        potType: 'terracotta',
      });
    expect(pRes.status).toBe(201);
    const plantId = pRes.body.plant._id;

    // User B cannot modify User A's plant
    const hijackRes = await request(app)
      .put(`/api/gardens/plants/${plantId}`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ name: 'Stolen' });
    expect(hijackRes.status).toBe(404);

    // Farm & CropZone
    const fRes = await request(app)
      .post('/api/farms')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ name: 'Green Valley Polyhouse', farmType: 'greenhouse', areaAcres: 3.5 });
    expect(fRes.status).toBe(201);

    const zRes = await request(app)
      .post('/api/farms/zones')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        farmId: fRes.body.farm._id,
        zoneName: 'Zone North-1',
        cropName: 'Heirloom Tomato',
        cropCategory: 'vegetables',
      });
    expect(zRes.status).toBe(201);

    const inspRes = await request(app)
      .post(`/api/farms/zones/${zRes.body.zone._id}/inspections`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ inspectorNote: 'Leaves vibrant, drip irrigation steady', healthScore: 92 });
    expect(inspRes.status).toBe(201);
    expect(inspRes.body.zone.inspections.length).toBe(1);

    // Watering a plant updates lastWateredAt and logs care activity
    const waterRes = await request(app)
      .post(`/api/gardens/plants/${plantId}/water`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(waterRes.status).toBe(200);
    expect(waterRes.body.plant.lastWateredAt).toBeTruthy();

    // Creating a plant for a new user without specifying gardenId auto-creates a garden
    const c = await request(app).post('/api/auth/register').send({
      fullName: 'User C',
      email: 'userc@farmvision.test',
      password: 'Password123',
    });
    const autoPlantRes = await request(app)
      .post('/api/gardens/plants')
      .set('Authorization', `Bearer ${c.body.token}`)
      .send({ name: 'Sacred Tulsi', category: 'medicinal' });
    expect(autoPlantRes.status).toBe(201);
    expect(autoPlantRes.body.garden).toBeTruthy();
    expect(autoPlantRes.body.plant.gardenId).toBe(autoPlantRes.body.garden._id);

    // Creating a crop zone without farmId auto-creates a default farm
    const autoZoneRes = await request(app)
      .post('/api/farms/zones')
      .set('Authorization', `Bearer ${c.body.token}`)
      .send({ zoneName: 'Auto Zone 1', cropName: 'Basil' });
    expect(autoZoneRes.status).toBe(201);
    expect(autoZoneRes.body.zone.farmId).toBeTruthy();
  });
});
