/**
 * Security tests (RED): Helmet headers, CORS, and rate limiting.
 * Tests fail until security middleware is wired in.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createTestContext, TestContext } from './helpers/testApp';

describe('Security middleware', () => {
  let ctx: TestContext;

  beforeEach(() => {
    ctx = createTestContext();
  });

  afterEach(() => ctx.cleanup());

  // ── Helmet ─────────────────────────────────────────────────────────────────

  it('sets X-Content-Type-Options: nosniff (Helmet)', async () => {
    const res = await request(ctx.app).get('/health');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
  });

  it('sets X-Frame-Options header (Helmet)', async () => {
    const res = await request(ctx.app).get('/health');
    // helmet sets SAMEORIGIN or DENY
    expect(res.headers['x-frame-options']).toBeTruthy();
  });

  it('removes X-Powered-By header', async () => {
    const res = await request(ctx.app).get('/health');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  // ── Health endpoint at /health (not /api/health) ───────────────────────────

  it('GET /health returns { status: ok }', async () => {
    const res = await request(ctx.app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  // ── Rate limiting ──────────────────────────────────────────────────────────

  it('auth routes enforce a stricter rate limit (429 after threshold)', async () => {
    // Fire 20 rapid requests; at least one should be rate-limited.
    // The auth limit is set low enough in test mode that this triggers.
    const responses = await Promise.all(
      Array.from({ length: 20 }, () =>
        request(ctx.app)
          .post('/api/auth/login')
          .send({ email: 'nobody@test.com', password: 'Password1!' })
      )
    );
    const tooManyRequests = responses.some((r) => r.status === 429);
    expect(tooManyRequests).toBe(true);
  });
});
