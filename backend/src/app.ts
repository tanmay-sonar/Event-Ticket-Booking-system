import cors from 'cors';
import express, { Express } from 'express';
import { AppConfig, getConfig } from './config/env';
import { AppDatabase } from './db/database';
import { createAuthenticateMiddleware } from './middleware/authMiddleware';
import { errorHandler } from './middleware/errorHandler';
import { SqliteEventRepository } from './repositories/sqliteEventRepository';
import { SqliteUserRepository } from './repositories/sqliteUserRepository';
import { createAuthRouter } from './routes/authRoutes';
import { createEventRouter } from './routes/eventRoutes';
import { AuthService } from './services/authService';
import { EventService } from './services/eventService';

export function createApp(db: AppDatabase, customConfig?: Partial<AppConfig>): Express {
  const config: AppConfig = { ...getConfig(), ...customConfig };
  const app = express();

  app.use(cors({ origin: config.corsOrigin, credentials: true }));
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  const userRepo = new SqliteUserRepository(db);
  const eventRepo = new SqliteEventRepository(db);

  const authService = new AuthService(userRepo, config);
  const eventService = new EventService(eventRepo);
  const authenticate = createAuthenticateMiddleware(config.jwtSecret);

  app.use('/api/auth', createAuthRouter(authService));
  app.use('/api/events', createEventRouter(eventService, authenticate));

  app.use(errorHandler);

  return app;
}
