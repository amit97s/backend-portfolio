import path from 'node:path';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { PROJECT_UPLOADS_DIR } from './middleware/uploadMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import projectRoutes from './routes/projectRoutes.js';

const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
const normalizeOrigin = (url) => url.trim().replace(/\/+$/, '');

const allowedOrigins = Array.from(
  new Set([
    ...(process.env.CLIENT_URL || '')
      .split(',')
      .map(normalizeOrigin)
      .filter(Boolean),
    'https://amitgosai.netlify.app',
  ])
);

app.use(
  cors({
    origin(origin, callback) {
      const normalized = origin ? normalizeOrigin(origin) : '';
      if (
        !normalized ||
        allowedOrigins.includes('*') ||
        allowedOrigins.includes(normalized)
      ) {
        return callback(null, true);
      }
      if (
        process.env.NODE_ENV !== 'production' &&
        /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(normalized)
      ) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
  })
);
app.use(express.json({ limit: '10kb' }));
app.use('/uploads', express.static(path.resolve(PROJECT_UPLOADS_DIR, '..')));

app.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'Backend is running!',
  });
});

app.get('/api/health', async (_req, res) => {
  let dbError;
  if (mongoose.connection.readyState !== 1) {
    try {
      await connectDB();
    } catch (err) {
      dbError = err.message;
    }
  }
  const dbStates = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  res.json({
    success: true,
    status: 'ok',
    database: dbStates[mongoose.connection.readyState] || 'unknown',
    ...(dbError && { dbError }),
  });
});

const requireDatabase = async (_req, res, next) => {
  let dbError;
  if (mongoose.connection.readyState !== 1) {
    try {
      await connectDB();
    } catch (err) {
      dbError = err.message;
    }
  }
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      success: false,
      message: dbError
        ? `Database connection failed: ${dbError}`
        : 'Database not connected yet. Please allow your IP in MongoDB Atlas Network Access.',
    });
  }
  return next();
};

app.use('/api/auth', requireDatabase, authRoutes);
app.use('/api/projects', requireDatabase, projectRoutes);
app.use('/api/contact', requireDatabase, contactRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
