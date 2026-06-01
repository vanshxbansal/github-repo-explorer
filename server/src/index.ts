import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import { getCacheBackend, initCache } from './cache/index.js';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { apiRateLimiter } from './middleware/rateLimiter.js';
import githubRoutes from './routes/github.routes.js';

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

async function start(): Promise<void> {
  await initCache();

  app.listen(env.port, () => {
    console.log(`Server running on http://localhost:${env.port}`);
    console.log(`Cache backend: ${getCacheBackend()}`);
  });
}

start().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});

export default app;
