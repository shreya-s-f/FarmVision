import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { User } from '../src/models/User.js';

describe('Auth API Module 2', () => {
  let app;

  beforeAll(async () => {
    await connectDB();
    await User.deleteMany({});
    app = createApp();
  });

  afterAll(async () => {
    await User.deleteMany({});
    await disconnectDB();
  });

  it('registers, logs in, reads profile, and never exposes password hash', async () => {
    const regRes = await request(app).post('/api/auth/register').send({
      fullName: 'Aarav Verma',
      email: 'aarav@farmvision.test',
      password: 'Password123',
      userCategory: 'both',
      location: { city: 'Pune', country: 'India' },
      preferredGrowingEnvironment: 'balcony',
    });

    expect(regRes.status).toBe(201);
    expect(regRes.body.token).toBeTruthy();
    expect(regRes.body.user.email).toBe('aarav@farmvision.test');
    expect(regRes.body.user.password).toBeUndefined();

    const dupRes = await request(app).post('/api/auth/register').send({
      fullName: 'Duplicate',
      email: 'aarav@farmvision.test',
      password: 'Password123',
    });
    expect(dupRes.status).toBe(409);

    const meUnauth = await request(app).get('/api/auth/me');
    expect(meUnauth.status).toBe(401);

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${regRes.body.token}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.user.fullName).toBe('Aarav Verma');

    const updateRes = await request(app)
      .put('/api/auth/profile')
      .set('Authorization', `Bearer ${regRes.body.token}`)
      .send({ activeMode: 'agriculture' });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.user.activeMode).toBe('agriculture');

    const forgotRes = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'aarav@farmvision.test' });
    expect(forgotRes.status).toBe(200);
    expect(forgotRes.body.devResetToken).toBeTruthy();

    const resetRes = await request(app)
      .post('/api/auth/reset-password')
      .send({ token: forgotRes.body.devResetToken, newPassword: 'NewPassword456' });
    expect(resetRes.status).toBe(200);

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'aarav@farmvision.test',
      password: 'NewPassword456',
    });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.token).toBeTruthy();
  });
});
