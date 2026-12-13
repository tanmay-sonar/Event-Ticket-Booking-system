import cors from 'cors';
import express, { Express } from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import { rateLimit } from 'express-rate-limit';
import { AppConfig, getConfig } from './config/env';
import { AppDatabase } from './db/database';
import { openApiSpec } from './docs/openapi';
import { createAuthenticateMiddleware } from './middleware/authMiddleware';
import { errorHandler } from './middleware/errorHandler';
import { SqliteBookingRepository } from './repositories/sqliteBookingRepository';
import { SqliteEventRepository } from './repositories/sqliteEventRepository';
import { SqliteUserRepository } from './repositories/sqliteUserRepository';
import { createAdminRouter } from './routes/adminRoutes';
import { createAuthRouter } from './routes/authRoutes';
import { createBookingRouter } from './routes/bookingRoutes';
import { createEventRouter } from './routes/eventRoutes';
import { AuthService } from './services/authService';
import { BookingService } from './services/bookingService';
import { EventService } from './services/eventService';

export function createApp(db: AppDatabase, customConfig?: Partial<AppConfig>): Express {
  const config: AppConfig = { ...getConfig(), ...customConfig };
  const app = express();

  // ── Security ──────────────────────────────────────────────────────────────
  app.use(helmet());
  app.use(
    cors({
      origin: config.corsOrigin,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  // ── Rate limiting ─────────────────────────────────────────────────────────
  // Login endpoint gets the tightest limit (brute-force protection).
  // Registration gets a broader limit (10x login) to allow batch test setups.
  // All other API routes share a generous 500/15-min limit.
  const loginLimiter = rateLimit({
    windowMs: config.authRateLimitWindowMs,
    max: config.loginRateLimitMax,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests, please try again later.' },
  });

  const registerLimiter = rateLimit({
    windowMs: config.authRateLimitWindowMs,
    max: config.authRateLimitMax,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests, please try again later.' },
  });

  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 500,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests, please try again later.' },
  });

  // ── Body parsing & logging ────────────────────────────────────────────────
  app.use(express.json());
  // Morgan request logging: skip when logStream is null (silent in tests)
  if (config.logStream) {
    app.use(morgan('combined', { stream: config.logStream }));
  }

  // ── Health check & API Docs (public, no rate limit) ───────────────────────
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });
  app.get('/api-docs/swagger.json', (_req, res) => {
    res.json(openApiSpec);
  });
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));

  // ── Repositories / Services / Middleware ──────────────────────────────────
  const userRepo = new SqliteUserRepository(db);
  const eventRepo = new SqliteEventRepository(db);
  const bookingRepo = new SqliteBookingRepository(db);

  const authService = new AuthService(userRepo, config);
  const eventService = new EventService(eventRepo, db);
  const bookingService = new BookingService(bookingRepo, eventRepo, db);
  const authenticate = createAuthenticateMiddleware(config.jwtSecret);

  // ── Routes ────────────────────────────────────────────────────────────────
  app.use('/api/auth', createAuthRouter(authService, loginLimiter, registerLimiter));
  app.use('/api/events', apiLimiter, createEventRouter(eventService, bookingService, authenticate));
  app.use('/api/bookings', apiLimiter, createBookingRouter(bookingService, authenticate));
  app.use('/api/admin', apiLimiter, createAdminRouter(bookingService, authenticate));

  // ── Error handler (must be last) ─────────────────────────────────────────
  app.use(errorHandler);

  return app;
}
