import dotenv from 'dotenv';

dotenv.config();

export interface AppConfig {
  port: number;
  jwtSecret: string;
  jwtExpiresIn: string;
  databasePath: string;
  corsOrigin: string;
  adminInviteCode: string;
}

export function getConfig(): AppConfig {
  return {
    port: Number(process.env.PORT ?? 4000),
    jwtSecret: process.env.JWT_SECRET ?? 'dev-secret-key-change-in-production',
    jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '24h',
    databasePath: process.env.DATABASE_PATH ?? './data/event-booking.db',
    corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
    adminInviteCode: process.env.ADMIN_INVITE_CODE ?? 'EVENTHUB-ADMIN-2026',
  };
}

