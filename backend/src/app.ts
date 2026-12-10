import cors from 'cors';
import express, { Express } from 'express';
import { AppConfig, getConfig } from './config/env';
import { AppDatabase } from './db/database';
import { errorHandler } from './middleware/errorHandler';
import { SqliteUserRepository } from './repositories/sqliteUserRepository';
import { createAuthRouter } from './routes/authRoutes';
import { AuthService } from './services/authService';

export function createApp(db: AppDatabase, customConfig?: Partial<AppConfig>): Express {
  const config: AppConfig = { ...getConfig(), ...customConfig };
  const app = express();

  app.use(cors({ origin: config.corsOrigin, credentials: true }));
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  const userRepo = new SqliteUserRepository(db);
  const authService = new AuthService(userRepo, config);

  app.use('/api/auth', createAuthRouter(authService));

  app.use(errorHandler);

  return app;
}
