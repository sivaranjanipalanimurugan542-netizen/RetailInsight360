import { createApp } from './app.js';
import { pool, testDatabaseConnection } from './config/database.js';
import { env } from './config/env.js';

async function startServer(): Promise<void> {
  try {
    await testDatabaseConnection();
    console.log(`MySQL connected successfully (${env.db.host}:${env.db.port}/${env.db.database})`);
  } catch (error) {
    console.error(
      'Warning: Unable to connect to MySQL at startup. Verify DB credentials in backend/.env and run npm run db:init.',
      error instanceof Error ? error.message : error
    );
  }

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`RetailBI Backend API listening on http://localhost:${env.port}`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await pool.end();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer();
