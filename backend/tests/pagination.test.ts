/**
 * Pagination & sorting tests (RED):
 * GET /api/events and GET /api/bookings/me must support page, limit, sortBy,
 * sortOrder query params and return { total, totalPages, page, limit, items }.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import {
  createTestContext,
  createUserAndToken,
  futureIso,
  TestContext,
} from './helpers/testApp';

describe('Pagination and sorting', () => {
  let ctx: TestContext;
  let adminToken: string;
  let userToken: string;

  beforeEach(async () => {
    ctx = createTestContext();
    adminToken = (await createUserAndToken(ctx.app, { email: 'admin@p.com', isAdmin: true })).token;
    userToken = (await createUserAndToken(ctx.app, { email: 'user@p.com', isAdmin: false })).token;

    // Create 5 future events
    for (let i = 1; i <= 5; i++) {
      await request(ctx.app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: `PAG-${i}`,
          name: `Paging Event ${i}`,
          venue: `Venue ${i}`,
          category: 'concert',
          dateTime: futureIso(i * 2),
          ticketPrice: i * 100,
          seatsAvailable: 20,
        });
    }
  });

  afterEach(() => ctx.cleanup());

  // ── Events list pagination ─────────────────────────────────────────────────

  it('GET /api/events returns pagination metadata', async () => {
    const res = await request(ctx.app)
      .get('/api/events?page=1&limit=2')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.events).toHaveLength(2);
    expect(res.body.total).toBe(5);
    expect(res.body.totalPages).toBe(3);
    expect(res.body.page).toBe(1);
    expect(res.body.limit).toBe(2);
  });

  it('GET /api/events page 2 returns next slice', async () => {
    const res = await request(ctx.app)
      .get('/api/events?page=2&limit=2')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.events).toHaveLength(2);
    expect(res.body.page).toBe(2);
  });

  it('GET /api/events last page may have fewer items', async () => {
    const res = await request(ctx.app)
      .get('/api/events?page=3&limit=2')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.events).toHaveLength(1);
    expect(res.body.page).toBe(3);
    expect(res.body.totalPages).toBe(3);
  });

  it('GET /api/events default pagination: page=1, limit=20, max limit capped at 100', async () => {
    // Default with no params
    const def = await request(ctx.app)
      .get('/api/events')
      .set('Authorization', `Bearer ${userToken}`);
    expect(def.status).toBe(200);
    expect(def.body.page).toBe(1);
    expect(def.body.limit).toBe(20);
    expect(def.body.events).toHaveLength(5); // only 5 exist

    // Requesting limit=200 should be capped to 100
    const capped = await request(ctx.app)
      .get('/api/events?limit=200')
      .set('Authorization', `Bearer ${userToken}`);
    expect(capped.body.limit).toBe(100);
  });

  it('GET /api/events supports sortBy=price_asc and price_desc', async () => {
    const asc = await request(ctx.app)
      .get('/api/events?sortBy=price&sortOrder=asc')
      .set('Authorization', `Bearer ${userToken}`);
    expect(asc.status).toBe(200);
    const prices: number[] = asc.body.events.map((e: { ticketPrice: number }) => e.ticketPrice);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));

    const desc = await request(ctx.app)
      .get('/api/events?sortBy=price&sortOrder=desc')
      .set('Authorization', `Bearer ${userToken}`);
    const pricesDesc: number[] = desc.body.events.map((e: { ticketPrice: number }) => e.ticketPrice);
    expect(pricesDesc).toEqual([...pricesDesc].sort((a, b) => b - a));
  });

  it('GET /api/events/search returns pagination metadata', async () => {
    const res = await request(ctx.app)
      .get('/api/events/search?category=concert&page=1&limit=3')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.events).toHaveLength(3);
    expect(res.body.total).toBe(5);
    expect(res.body.totalPages).toBe(2);
  });

  // ── Bookings pagination ────────────────────────────────────────────────────

  it('GET /api/bookings/me returns pagination metadata', async () => {
    // Book 3 events
    const eventsRes = await request(ctx.app)
      .get('/api/events')
      .set('Authorization', `Bearer ${userToken}`);
    const eventIds: string[] = eventsRes.body.events.slice(0, 3).map((e: { id: string }) => e.id);

    for (const id of eventIds) {
      await request(ctx.app)
        .post(`/api/events/${id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 1 });
    }

    const res = await request(ctx.app)
      .get('/api/bookings/me?page=1&limit=2')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.bookings).toHaveLength(2);
    expect(res.body.total).toBe(3);
    expect(res.body.totalPages).toBe(2);
    expect(res.body.page).toBe(1);
    expect(res.body.limit).toBe(2);
  });
});
