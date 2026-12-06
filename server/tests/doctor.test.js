import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { User } from '../src/models/User.js';
import { PlantAnalysis } from '../src/models/PlantAnalysis.js';
import { Notification } from '../src/models/Notification.js';

describe('AI Plant Doctor API Module 6', () => {
  let app;
  let token;

  beforeAll(async () => {
    await connectDB();
    await Promise.all([
      User.deleteMany({}),
      PlantAnalysis.deleteMany({}),
      Notification.deleteMany({}),
    ]);
    app = createApp();
    const reg = await request(app).post('/api/auth/register').send({
      fullName: 'Doctor Tester',
      email: 'doctor@farmvision.test',
      password: 'Password123',
    });
    token = reg.body.token;
  });

  afterAll(async () => {
    await Promise.all([
      User.deleteMany({}),
      PlantAnalysis.deleteMany({}),
      Notification.deleteMany({}),
    ]);
    await disconnectDB();
  });

  it('returns 503 configuration notice when GEMINI_API_KEY is unset and persists report when analyzer is provided', async () => {
    const statusRes = await request(app)
      .get('/api/doctor/status')
      .set('Authorization', `Bearer ${token}`);
    expect(statusRes.status).toBe(200);
    expect(typeof statusRes.body.configured).toBe('boolean');

    const fakePng = Buffer.from(
      '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082',
      'hex'
    );

    const unconfiguredRes = await request(app)
      .post('/api/doctor/analyze')
      .set('Authorization', `Bearer ${token}`)
      .field('plantName', 'Crimson Rose')
      .field('partAnalyzed', 'leaf')
      .attach('image', fakePng, 'rose-leaf.png');
    expect(unconfiguredRes.status).toBe(503);
    expect(unconfiguredRes.body.code).toBe('AI_NOT_CONFIGURED');

    // Inject test analyzer to verify full upload -> MongoDB persistence -> Notification pipeline
    app.locals.plantAnalyzer = async () => ({
      possibleIssue: 'Possible early powdery mildew spotting',
      confidenceNote: 'Moderate visual clarity; advisory only',
      severity: 'moderate',
      possibleCauses: ['High nighttime humidity', 'Limited airflow'],
      suggestedActions: ['Remove heavily spotted leaves', 'Water at soil base in morning'],
    });

    const analyzedRes = await request(app)
      .post('/api/doctor/analyze')
      .set('Authorization', `Bearer ${token}`)
      .field('plantName', 'Crimson Rose')
      .field('partAnalyzed', 'leaf')
      .attach('image', fakePng, 'rose-leaf.png');
    expect(analyzedRes.status).toBe(201);
    expect(analyzedRes.body.report.possibleIssue).toContain('powdery mildew');
    expect(analyzedRes.body.report.uncertaintyDisclaimer).toBeTruthy();

    const historyRes = await request(app)
      .get('/api/doctor/history')
      .set('Authorization', `Bearer ${token}`);
    expect(historyRes.status).toBe(200);
    expect(historyRes.body.reports.length).toBe(1);
  });
});
