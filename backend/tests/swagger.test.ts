/**
 * Swagger / OpenAPI tests (RED)
 *
 * GET /api-docs — must respond 200 and serve Swagger UI HTML
 * GET /api-docs/swagger.json (or /api-docs-json) — must serve the OpenAPI spec
 *   and that spec must list all required routes.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createTestContext, TestContext } from './helpers/testApp';

describe('GET /api-docs — Swagger UI', () => {
  let ctx: TestContext;

  beforeEach(() => { ctx = createTestContext(); });
  afterEach(() => ctx.cleanup());

  it('GET /api-docs returns 200 with HTML content (Swagger UI)', async () => {
    const res = await request(ctx.app).get('/api-docs');
    // swagger-ui-express redirects to /api-docs/ — accept both
    expect([200, 301, 302]).toContain(res.status);
    if (res.status === 200) {
      expect(res.headers['content-type']).toMatch(/html/i);
    }
  });

  it('GET /api-docs/ serves the Swagger UI page', async () => {
    const res = await request(ctx.app).get('/api-docs/');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/html/i);
    expect(res.text).toMatch(/swagger/i);
  });

  it('OpenAPI spec lists all required route paths', async () => {
    // swagger-ui-express exposes the raw spec at /api-docs-json or as a JSON endpoint
    const res = await request(ctx.app).get('/api-docs/swagger.json');
    expect(res.status).toBe(200);

    const spec = res.body as { paths: Record<string, unknown> };
    const paths = Object.keys(spec.paths ?? {});

    const required = [
      '/api/auth/register',
      '/api/auth/login',
      '/api/events',
      '/api/events/search',
      '/api/events/{id}',
      '/api/events/{id}/add-seats',
      '/api/events/{id}/book',
      '/api/bookings/me',
      '/api/bookings/{id}/cancel',
      '/api/admin/stats',
      '/health',
    ];

    for (const route of required) {
      expect(paths).toContain(route);
    }
  });

  it('OpenAPI spec includes JWT bearer security scheme', async () => {
    const res = await request(ctx.app).get('/api-docs/swagger.json');
    expect(res.status).toBe(200);
    const spec = res.body as {
      components?: { securitySchemes?: Record<string, unknown> };
    };
    const schemes = spec.components?.securitySchemes ?? {};
    const hasBearerScheme = Object.values(schemes).some(
      (s: unknown) =>
        typeof s === 'object' &&
        s !== null &&
        'scheme' in s &&
        (s as Record<string, string>).scheme === 'bearer'
    );
    expect(hasBearerScheme).toBe(true);
  });
});
