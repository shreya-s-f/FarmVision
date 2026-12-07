import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { env } from '../src/config/env.js';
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
    const prevKey = env.geminiApiKey;
    env.geminiApiKey = '';
    try {
      const statusRes = await request(app)
        .get('/api/doctor/status')
        .set('Authorization', `Bearer ${token}`);
      expect(statusRes.status).toBe(200);
      expect(statusRes.body.configured).toBe(false);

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

    // AI Plant-Care Assistant Q&A
    const unconfAsk = await request(app)
      .post('/api/doctor/ask')
      .set('Authorization', `Bearer ${token}`)
      .send({ question: 'How to prune roses?' });
    expect(unconfAsk.status).toBe(503);

    app.locals.plantAssistant = async ({ question }) => ({
      answer: `Prune dead canes cleanly in late winter for: ${question}`,
      modelUsed: 'gemini-2.0-flash',
    });

      const askRes = await request(app)
        .post('/api/doctor/ask')
        .set('Authorization', `Bearer ${token}`)
        .send({ question: 'How to prune roses?', plantContext: 'Crimson Rose' });
      expect(askRes.status).toBe(200);
      expect(askRes.body.answer).toContain('Prune dead canes');
    } finally {
      env.geminiApiKey = prevKey;
    }
  });
});
