/**
 * Admin stats endpoint tests (RED)
 *
 * GET /api/admin/stats — admin only
 * Returns:
 *   totalBookings   — count of confirmed bookings only
 *   totalRevenue    — sum of totalPrice for confirmed bookings only
 *   seatsSoldPerEvent — array of { eventId, eventName, eventCode, seatsSold }
 *
 * Business rules:
 *   - Cancelled bookings must NOT count toward any figure
 *   - 401 without a token
 *   - 403 for a regular user
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import {
  createTestContext,
  createUserAndToken,
  futureIso,
  TestContext,
} from './helpers/testApp';

describe('GET /api/admin/stats', () => {
  let ctx: TestContext;
  let adminToken: string;
  let userToken: string;

  beforeEach(async () => {
    ctx = createTestContext();
    adminToken = (
      await createUserAndToken(ctx.app, { email: 'admin@stats.com', isAdmin: true })
    ).token;
    userToken = (
      await createUserAndToken(ctx.app, { email: 'user@stats.com', isAdmin: false })
    ).token;
  });

  afterEach(() => ctx.cleanup());

  // ── Auth ──────────────────────────────────────────────────────────────────

  it('returns 401 without a token', async () => {
    const res = await request(ctx.app).get('/api/admin/stats');
    expect(res.status).toBe(401);
  });

  it('returns 403 for a regular user', async () => {
    const res = await request(ctx.app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.status).toBe(403);
  });

  // ── Correct numbers ───────────────────────────────────────────────────────

  it('returns zero stats when there are no bookings', async () => {
    const res = await request(ctx.app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.totalBookings).toBe(0);
    expect(res.body.totalRevenue).toBe(0);
    expect(res.body.seatsSoldPerEvent).toEqual([]);
  });

  it('counts only confirmed bookings and sums revenue correctly', async () => {
    // Create two events
    const ev1 = await request(ctx.app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'STAT-1',
        name: 'Stats Concert',
        venue: 'Hall A',
        category: 'concert',
        dateTime: futureIso(5),
        ticketPrice: 100,
        seatsAvailable: 20,
      });
    const ev2 = await request(ctx.app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'STAT-2',
        name: 'Stats Theatre',
        venue: 'Hall B',
        category: 'theatre',
        dateTime: futureIso(10),
        ticketPrice: 200,
        seatsAvailable: 20,
      });

    // Book 3 tickets on ev1 (totalPrice 300) and 2 on ev2 (totalPrice 400)
    await request(ctx.app)
      .post(`/api/events/${ev1.body.id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 3 });

    const booking2 = await request(ctx.app)
      .post(`/api/events/${ev2.body.id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 2 });

    // Cancel booking2 — must NOT count
    await request(ctx.app)
      .post(`/api/bookings/${booking2.body.id}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);

    const res = await request(ctx.app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    // Only the confirmed booking (ev1, 3 tickets @ 100) counts
    expect(res.body.totalBookings).toBe(1);
    expect(res.body.totalRevenue).toBe(300);

    // seatsSoldPerEvent only includes events with confirmed bookings
    expect(res.body.seatsSoldPerEvent).toHaveLength(1);
    expect(res.body.seatsSoldPerEvent[0]).toMatchObject({
      eventId: ev1.body.id,
      eventCode: 'STAT-1',
      eventName: 'Stats Concert',
      seatsSold: 3,
    });
  });

  it('cancelled bookings do not count in any stat', async () => {
    const ev = await request(ctx.app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'STAT-3',
        name: 'All Cancelled Show',
        venue: 'Hall C',
        category: 'sports',
        dateTime: futureIso(5),
        ticketPrice: 50,
        seatsAvailable: 20,
      });

    const b = await request(ctx.app)
      .post(`/api/events/${ev.body.id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 4 });

    await request(ctx.app)
      .post(`/api/bookings/${b.body.id}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);

    const res = await request(ctx.app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.totalBookings).toBe(0);
    expect(res.body.totalRevenue).toBe(0);
    expect(res.body.seatsSoldPerEvent).toEqual([]);
  });

  it('aggregates seats sold across multiple confirmed bookings on the same event', async () => {
    const ev = await request(ctx.app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'STAT-4',
        name: 'Multi-Booking Show',
        venue: 'Hall D',
        category: 'conference',
        dateTime: futureIso(7),
        ticketPrice: 75,
        seatsAvailable: 20,
      });

    const user2Token = (
      await createUserAndToken(ctx.app, { email: 'user2@stats.com' })
    ).token;

    // Two different users each book tickets
    await request(ctx.app)
      .post(`/api/events/${ev.body.id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 2 });

    await request(ctx.app)
      .post(`/api/events/${ev.body.id}/book`)
      .set('Authorization', `Bearer ${user2Token}`)
      .send({ tickets: 3 });

    const res = await request(ctx.app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.totalBookings).toBe(2);
    expect(res.body.totalRevenue).toBe(5 * 75); // 375
    expect(res.body.seatsSoldPerEvent[0].seatsSold).toBe(5);
  });
});
