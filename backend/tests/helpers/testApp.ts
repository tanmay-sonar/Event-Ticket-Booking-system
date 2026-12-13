import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { Express } from 'express';
import request from 'supertest';
import { createApp } from '../../src/app';
import { AppDatabase, createDatabase } from '../../src/db/database';

export const TEST_ADMIN_INVITE_CODE = 'TEST-ADMIN-CODE';

export interface TestContext {
  app: Express;
  db: AppDatabase;
  dbPath: string;
  cleanup: () => void;
}

/**
 * Creates an isolated Express application backed by a real temporary SQLite file
 * on disk (never in-memory) so every test suite exercises real DB persistence.
 */
export function createTestContext(): TestContext {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'event-booking-test-'));
  const dbPath = path.join(tmpDir, 'test.sqlite');
  const db = createDatabase(dbPath);
  const app = createApp(db, {
    adminInviteCode: TEST_ADMIN_INVITE_CODE,
    // High register limit so concurrency tests (10 users) aren't throttled.
    authRateLimitMax: 200,
    // Low login limit so the security test triggers 429 with 20 rapid requests.
    loginRateLimitMax: 10,
    authRateLimitWindowMs: 60 * 1000,
    // Silence Morgan in tests
    logStream: null,
  });

  return {
    app,
    db,
    dbPath,
    cleanup: () => {
      db.close();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    },
  };
}

export async function createUserAndToken(
  app: Express,
  overrides: { name?: string; email?: string; password?: string; isAdmin?: boolean } = {}
): Promise<{ token: string; userId: string }> {
  const res = await request(app)
    .post('/api/auth/register')
    .send({
      name: overrides.name ?? 'Test User',
      email: overrides.email ?? `user-${Math.random().toString(36).slice(2)}@example.com`,
      password: overrides.password ?? 'Password123!',
      adminCode: overrides.isAdmin ? TEST_ADMIN_INVITE_CODE : undefined,
    });

  if (res.status !== 201) {
    throw new Error(`Failed to create test user: ${res.status} ${JSON.stringify(res.body)}`);
  }

  return { token: res.body.token, userId: res.body.user.id };
}

export function futureIso(daysFromNow: number): string {
  return new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000).toISOString();
}

export function pastIso(daysAgo: number): string {
  return new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();
}
