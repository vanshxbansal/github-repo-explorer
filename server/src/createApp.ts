import cors from 'cors';
import express, { type Express } from 'express';
import { getCacheBackend, initCache } from './cache/index.js';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { apiRateLimiter } from './middleware/rateLimiter.js';
import githubRoutes from './routes/github.routes.js';

export function createApp(): Express {
  const app = express();

  app.use(
    cors({
      origin: env.clientUrl,
      methods: ['GET'],
    }),
  );
  app.use(express.json());

  app.get('/', (_req, res) => {
    res.json({ message: 'GitHub Explorer API', health: '/api/health' });
  });

  app.use('/api', apiRateLimiter, githubRoutes);
  app.use(errorHandler);

  return app;
}

export async function prepareApp(): Promise<void> {
  await initCache();
  console.log(`Cache backend: ${getCacheBackend()}`);
}
