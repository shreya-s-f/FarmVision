import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';
import { env } from './config/env.js';
import authRoutes from './routes/authRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import gardenRoutes from './routes/gardenRoutes.js';
import farmRoutes from './routes/farmRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import doctorRoutes from './routes/doctorRoutes.js';
import careRoutes from './routes/careRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import weatherRoutes from './routes/weatherRoutes.js';
import knowledgeRoutes from './routes/knowledgeRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp() {
  const app = express();

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );
  const allowedOrigins = Array.from(
    new Set([env.clientUrl, 'http://localhost:5173', 'http://localhost:5174'].filter(Boolean))
  );

  app.use(
    cors({
      origin: allowedOrigins,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  if (env.nodeEnv !== 'test') {
    app.use(morgan('dev'));
  }

  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use('/api', limiter);

  app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'FarmVision 3D API',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/dashboard', dashboardRoutes);
  app.use('/api/gardens', gardenRoutes);
  app.use('/api/farms', farmRoutes);
  app.use('/api/uploads', uploadRoutes);
  app.use('/api/doctor', doctorRoutes);
  app.use('/api/care', careRoutes);
  app.use('/api/analytics', analyticsRoutes);
  app.use('/api/weather', weatherRoutes);
  app.use('/api/knowledge', knowledgeRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/admin', adminRoutes);

  app.use((err, _req, res, _next) => {
    const status = err.status || 500;
    res.status(status).json({
      success: false,
      message: err.message || 'Internal server error',
    });
  });

  return app;
}
