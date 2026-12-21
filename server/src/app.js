import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import authRoutes from './routes/auth.routes.js';
import questionRoutes from './routes/question.routes.js';
import evalRoutes from './routes/eval.routes.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

// Builds the Express app. index.js starts it; tests use it directly, without a real port.
export function createApp() {
  const app = express();

  app.set('trust proxy', 1); // Render sits in front of us; needed for correct client IPs in rate limits
  app.use(helmet());
  app.use(cors({
    origin(origin, cb) {
      // no Origin = Postman, curl or server-to-server; browsers always send one
      if (!origin || env.clientOrigins.includes(origin)) return cb(null, true);
      cb(null, false);
    },
  }));
  app.use(express.json({ limit: '10kb' }));
  if (env.nodeEnv !== 'test') app.use(morgan(env.nodeEnv === 'production' ? 'tiny' : 'dev'));

  // The API's own address (what the course link opens): a short description instead of a 404.
  app.get('/', (req, res) => res.json({
    name: 'Dabneuli API',
    status: 'ok',
    frontend: 'https://dabneuli.vercel.app',
    docs: 'https://github.com/SabaMuladze7/Final-Project--Dabneuli#api-endpoints',
    endpoints: ['/api/health', '/api/auth', '/api/questions', '/api/eval'],
  }));
  app.get('/api/health', (req, res) => res.json({ ok: true }));
  app.use('/api/auth', authRoutes);
  app.use('/api/questions', questionRoutes);
  app.use('/api/eval', evalRoutes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
