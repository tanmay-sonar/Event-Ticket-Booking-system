/**
 * Logging test: Morgan request logging must be wired into the app.
 * We test that createApp accepts a logStream in its config (so Morgan output
 * can be redirected in tests or to a file in production) and that the app
 * still serves requests correctly when logging is active.
 */
import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';
import { createDatabase } from '../src/db/database';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { TEST_ADMIN_INVITE_CODE } from './helpers/testApp';

describe('Request logging (Morgan)', () => {
  it('Morgan writes a log line for each request when logStream is provided', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'log-test-'));
    const dbPath = path.join(tmpDir, 'log-test.sqlite');
    const db = createDatabase(dbPath);

    const lines: string[] = [];
    const mockStream = {
      write: (line: string) => { lines.push(line); },
    } as unknown as NodeJS.WritableStream;

    const app = createApp(db, {
      adminInviteCode: TEST_ADMIN_INVITE_CODE,
      logStream: mockStream,
      loginRateLimitMax: 50,
      authRateLimitMax: 200,
    });

    await request(app).get('/health');

    db.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });

    // At least one log line should have been written for GET /health
    expect(lines.length).toBeGreaterThan(0);
    expect(lines[0]).toMatch(/GET/);
  });

  it('app still works normally when logStream is null (silent mode for tests)', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'log-silent-'));
    const dbPath = path.join(tmpDir, 'silent.sqlite');
    const db = createDatabase(dbPath);

    const app = createApp(db, {
      adminInviteCode: TEST_ADMIN_INVITE_CODE,
      logStream: null,
      loginRateLimitMax: 50,
      authRateLimitMax: 200,
    });

    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');

    db.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });
});
