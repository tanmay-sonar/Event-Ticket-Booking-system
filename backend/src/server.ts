import { createApp } from './app';
import { getConfig } from './config/env';
import { createDatabase } from './db/database';
import { seedDatabase } from './db/seed';

async function startServer(): Promise<void> {
  const config = getConfig();
  const db = createDatabase(config.databasePath);
  await seedDatabase(db);

  const app = createApp(db, config);
  const server = app.listen(config.port, () => {
    console.log(`EventPulse API listening on http://localhost:${config.port}`);
  });

  const shutdown = () => {
    server.close(() => {
      db.close();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

