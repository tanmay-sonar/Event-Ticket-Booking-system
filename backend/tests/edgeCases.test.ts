import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { seedDatabase } from '../src/db/seed';
import {
  createTestContext,
  createUserAndToken,
  futureIso,
  TestContext,
} from './helpers/testApp';

describe('Edge Cases, Error Handling & Seeding', () => {
  let ctx: TestContext;

  beforeEach(() => {
    ctx = createTestContext();
  });

  afterEach(() => {
    ctx.cleanup();
  });

  it('rejects malformed or invalid JWT tokens with 401', async () => {
    const res = await request(ctx.app)
      .get('/api/events')
      .set('Authorization', 'Bearer invalid.jwt.token');
    expect(res.status).toBe(401);
  });

  it('rejects an already-expired JWT with 401 and a clear error message', async () => {
    // Sign a token that expired 1 second ago
    const expiredToken = jwt.sign(
      { userId: 'u-fake', email: 'x@x.com', role: 'user', name: 'X' },
      'dev-secret-key-change-in-production', // matches testApp default
      { expiresIn: -1 } // already expired
    );

    const res = await request(ctx.app)
      .get('/api/events')
      .set('Authorization', `Bearer ${expiredToken}`);

    expect(res.status).toBe(401);
    expect(res.body.error).toMatch(/invalid|expired/i);
  });

  it('returns 404 for unknown event or booking IDs', async () => {
    const admin = await createUserAndToken(ctx.app, { isAdmin: true });
    const user = await createUserAndToken(ctx.app, { isAdmin: false });

    const missingBook = await request(ctx.app)
      .post('/api/events/non-existent-id/book')
      .set('Authorization', `Bearer ${user.token}`)
      .send({ tickets: 1 });
    expect(missingBook.status).toBe(404);

    const missingCancel = await request(ctx.app)
      .post('/api/bookings/non-existent-id/cancel')
      .set('Authorization', `Bearer ${user.token}`);
    expect(missingCancel.status).toBe(404);

    const missingUpdate = await request(ctx.app)
      .put('/api/events/non-existent-id')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ name: 'Nope' });
    expect(missingUpdate.status).toBe(404);

    const missingDelete = await request(ctx.app)
      .delete('/api/events/non-existent-id')
      .set('Authorization', `Bearer ${admin.token}`);
    expect(missingDelete.status).toBe(404);

    const missingAddSeats = await request(ctx.app)
      .post('/api/events/non-existent-id/add-seats')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ seats: 10 });
    expect(missingAddSeats.status).toBe(404);
  });

  it('prevents booking a sold-out event (0 seats available) and allows admin to restock seats', async () => {
    const admin = await createUserAndToken(ctx.app, { isAdmin: true });
    const user = await createUserAndToken(ctx.app, { isAdmin: false });

    const ev = await request(ctx.app)
      .post('/api/events')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({
        eventCode: 'SOLDOUT-1',
        name: 'Sold Out Show',
        venue: 'Arena',
        category: 'concert',
        dateTime: futureIso(4),
        ticketPrice: 33.33,
        seatsAvailable: 0,
      });

    const failBook = await request(ctx.app)
      .post(`/api/events/${ev.body.id}/book`)
      .set('Authorization', `Bearer ${user.token}`)
      .send({ tickets: 1 });
    expect(failBook.status).toBe(400);

    await request(ctx.app)
      .post(`/api/events/${ev.body.id}/add-seats`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ seats: 3 });

    const okBook = await request(ctx.app)
      .post(`/api/events/${ev.body.id}/book`)
      .set('Authorization', `Bearer ${user.token}`)
      .send({ tickets: 3 });
    expect(okBook.status).toBe(201);
    expect(okBook.body.totalPrice).toBe(99.99);
  });

  it('seeds demo users and events idempotently without duplicating rows', async () => {
    await seedDatabase(ctx.db);
    await seedDatabase(ctx.db);

    const loginAdmin = await request(ctx.app).post('/api/auth/login').send({
      email: 'admin@eventpulse.com',
      password: 'Admin@123',
    });
    expect(loginAdmin.status).toBe(200);
    expect(loginAdmin.body.user.role).toBe('admin');

    const eventsRes = await request(ctx.app)
      .get('/api/events')
      .set('Authorization', `Bearer ${loginAdmin.body.token}`);
    expect(eventsRes.status).toBe(200);
    expect(eventsRes.body.events).toHaveLength(7);
  });
});

