import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import sequelize from './config/database';
import { env } from './config/env.config';
import authRoutes from './routes/auth.routes';
import { errorHandler } from './middleware/error.middleware';

// Import models to register them with Sequelize
import './models';

const app = express();

// ── Global Middleware ─────────────────────────────────
app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ── Health Check ──────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── Routes ────────────────────────────────────────────
app.use('/api/auth', authRoutes);

// ── 404 Handler ───────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// ── Global Error Handler ──────────────────────────────
app.use(errorHandler);

// ── Start Server ──────────────────────────────────────
async function bootstrap(): Promise<void> {
  try {
    // Test database connection
    await sequelize.authenticate();
    console.log('✅ Database connection established');

    // Sync models (creates tables if they don't exist)
    await sequelize.sync({ alter: env.nodeEnv === 'development' });
    console.log('✅ Database models synced');

    // Start listening
    app.listen(env.port, () => {
      console.log(`🚀 Server running on http://localhost:${env.port}`);
      console.log(`📋 Environment: ${env.nodeEnv}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

bootstrap();

export default app;
