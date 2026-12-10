import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { Express } from 'express';
import { createApp } from '../../src/app';
import { AppDatabase, createDatabase } from '../../src/db/database';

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
  const app = createApp(db);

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
