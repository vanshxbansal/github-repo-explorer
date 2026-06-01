import 'dotenv/config';
import { createApp, prepareApp } from './createApp.js';
import { env } from './config/env.js';

async function start(): Promise<void> {
  await prepareApp();
  const app = createApp();

  app.listen(env.port, () => {
    console.log(`Server running on http://localhost:${env.port}`);
  });
}

start().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
