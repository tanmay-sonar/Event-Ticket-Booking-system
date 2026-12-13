import dotenv from 'dotenv';

dotenv.config();

export interface AppConfig {
  port: number;
  jwtSecret: string;
  jwtExpiresIn: string;
  databasePath: string;
  corsOrigin: string;
  adminInviteCode: string;
  /** Rate limit window in ms for auth routes. Default: 15 min. Override in tests. */
  authRateLimitWindowMs: number;
  /** Max requests per window for auth routes. Set low in tests to trigger 429 easily. */
  authRateLimitMax: number;
  /** Max requests for login specifically (brute-force protection). Lower than general auth. */
  loginRateLimitMax: number;
  /**
   * Optional writable stream for Morgan request logs.
   * Pass null to silence logging (useful in tests).
   * Defaults to process.stdout in production.
   */
  logStream: NodeJS.WritableStream | null;
}

export function getConfig(): AppConfig {
  return {
    port: Number(process.env.PORT ?? 4000),
    jwtSecret: process.env.JWT_SECRET ?? 'dev-secret-key-change-in-production',
    jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '24h',
    databasePath: process.env.DATABASE_PATH ?? './data/event-booking.db',
    corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
    adminInviteCode: process.env.ADMIN_INVITE_CODE ?? 'EVENTHUB-ADMIN-2026',
    authRateLimitWindowMs: Number(process.env.AUTH_RATE_LIMIT_WINDOW_MS ?? 15 * 60 * 1000),
    authRateLimitMax: Number(process.env.AUTH_RATE_LIMIT_MAX ?? 100),
    loginRateLimitMax: Number(process.env.LOGIN_RATE_LIMIT_MAX ?? 20),
    logStream: process.stdout,
  };
}

