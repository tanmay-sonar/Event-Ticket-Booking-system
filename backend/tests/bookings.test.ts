import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import {
  createTestContext,
  createUserAndToken,
  futureIso,
  pastIso,
  TestContext,
} from './helpers/testApp';

describe('Bookings API (/api/events/:id/book, /api/events/:id/add-seats, /api/bookings)', () => {
  let ctx: TestContext;
  let adminToken: string;
  let userToken: string;
  let userId: string;
  let otherUserToken: string;
  let upcomingEventId: string;
  let pastEventId: string;

  beforeEach(async () => {
    ctx = createTestContext();
    adminToken = (await createUserAndToken(ctx.app, { email: 'admin@test.com', isAdmin: true }))
      .token;

    const u1 = await createUserAndToken(ctx.app, { email: 'alice@test.com', name: 'Alice' });
    userToken = u1.token;
    userId = u1.userId;

    otherUserToken = (
      await createUserAndToken(ctx.app, { email: 'bob@test.com', name: 'Bob' })
    ).token;

    const upcomingRes = await request(ctx.app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'SHOW-2026',
        name: 'Electric Horizons',
        venue: 'SkyDome Arena',
        category: 'concert',
        dateTime: futureIso(7),
        ticketPrice: 50,
        seatsAvailable: 10,
      });
    upcomingEventId = upcomingRes.body.id;

    const pastRes = await request(ctx.app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'OLD-2025',
        name: 'Yesterday Encore',
        venue: 'Old Hall',
        category: 'theatre',
        dateTime: pastIso(1),
        ticketPrice: 40,
        seatsAvailable: 20,
      });
    pastEventId = pastRes.body.id;
  });

  afterEach(() => {
    ctx.cleanup();
  });

  describe('POST /api/events/:id/book', () => {
    it('books tickets, calculates totalPrice, stores confirmed booking, and decrements seats', async () => {
      const bookRes = await request(ctx.app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 3 });

      expect(bookRes.status).toBe(201);
      expect(bookRes.body).toMatchObject({
        userId,
        eventId: upcomingEventId,
        tickets: 3,
        totalPrice: 150,
        status: 'confirmed',
      });
      expect(bookRes.body.id).toEqual(expect.any(String));
      expect(bookRes.body.bookedAt).toEqual(expect.any(String));

      // Verify seatsAvailable decreased from 10 to 7
      const eventsRes = await request(ctx.app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);
      const updatedEvent = eventsRes.body.events.find(
        (e: { id: string }) => e.id === upcomingEventId
      );
      expect(updatedEvent.seatsAvailable).toBe(7);
    });

    it('preserves the booking totalPrice even if the event ticketPrice changes later', async () => {
      const bookRes = await request(ctx.app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 });
      expect(bookRes.status).toBe(201);
      expect(bookRes.body.totalPrice).toBe(100);

      await request(ctx.app)
        .put(`/api/events/${upcomingEventId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ticketPrice: 99 });

      const meRes = await request(ctx.app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${userToken}`);
      expect(meRes.status).toBe(200);
      expect(meRes.body.bookings[0].totalPrice).toBe(100);
    });

    it('rejects non-integer, zero, negative, or excessive ticket counts without changing seats', async () => {
      for (const badTickets of [0, -2, 1.5, 'two', 11]) {
        const res = await request(ctx.app)
          .post(`/api/events/${upcomingEventId}/book`)
          .set('Authorization', `Bearer ${userToken}`)
          .send({ tickets: badTickets });
        expect(res.status).toBe(400);
      }

      const eventsRes = await request(ctx.app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);
      const event = eventsRes.body.events.find((e: { id: string }) => e.id === upcomingEventId);
      expect(event.seatsAvailable).toBe(10);
    });

    it('rejects booking an event whose date and time have already passed', async () => {
      const res = await request(ctx.app)
        .post(`/api/events/${pastEventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 1 });

      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/past|already started/i);
    });

    it('requires authentication', async () => {
      const res = await request(ctx.app)
        .post(`/api/events/${upcomingEventId}/book`)
        .send({ tickets: 1 });
      expect(res.status).toBe(401);
    });
  });

  describe('POST /api/events/:id/add-seats', () => {
    it('allows admin to add seats to an event and rejects invalid seat counts or non-admins', async () => {
      const forbidden = await request(ctx.app)
        .post(`/api/events/${upcomingEventId}/add-seats`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ seats: 50 });
      expect(forbidden.status).toBe(403);

      const badSeats = await request(ctx.app)
        .post(`/api/events/${upcomingEventId}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 0 });
      expect(badSeats.status).toBe(400);

      const okRes = await request(ctx.app)
        .post(`/api/events/${upcomingEventId}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 50 });
      expect(okRes.status).toBe(200);
      expect(okRes.body.seatsAvailable).toBe(60);
    });
  });

  describe('GET /api/bookings/me & POST /api/bookings/:id/cancel', () => {
    it('lists only the logged-in user bookings with event metadata', async () => {
      await request(ctx.app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 });

      await request(ctx.app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set('Authorization', `Bearer ${otherUserToken}`)
        .send({ tickets: 4 });

      const meRes = await request(ctx.app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${userToken}`);

      expect(meRes.status).toBe(200);
      expect(meRes.body.bookings).toHaveLength(1);
      expect(meRes.body.bookings[0]).toMatchObject({
        userId,
        tickets: 2,
        status: 'confirmed',
        event: {
          id: upcomingEventId,
          name: 'Electric Horizons',
          eventCode: 'SHOW-2026',
        },
      });
    });

    it('allows the booking owner to cancel once before the event starts and restores seats', async () => {
      const bookRes = await request(ctx.app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 4 });
      const bookingId = bookRes.body.id;

      // Another user (even admin) cannot cancel someone else's booking
      const otherCancel = await request(ctx.app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${otherUserToken}`);
      expect(otherCancel.status).toBe(403);

      const adminCancel = await request(ctx.app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(adminCancel.status).toBe(403);

      // Owner cancels
      const cancelRes = await request(ctx.app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(cancelRes.status).toBe(200);
      expect(cancelRes.body.status).toBe('cancelled');

      // Seats restored to 10
      const eventsRes = await request(ctx.app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);
      const event = eventsRes.body.events.find((e: { id: string }) => e.id === upcomingEventId);
      expect(event.seatsAvailable).toBe(10);

      // Cannot cancel twice
      const secondCancel = await request(ctx.app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(secondCancel.status).toBe(409);
      expect(secondCancel.body.error).toMatch(/already cancelled/i);
    });

    it('rejects cancelling a booking after the event has already started', async () => {
      // Create a soon-to-start event, book it, then move its dateTime to the past
      const soonRes = await request(ctx.app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'SOON-1',
          name: 'Opening Act',
          venue: 'Club One',
          category: 'concert',
          dateTime: futureIso(1),
          ticketPrice: 30,
          seatsAvailable: 10,
        });

      const bookRes = await request(ctx.app)
        .post(`/api/events/${soonRes.body.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 });

      await request(ctx.app)
        .put(`/api/events/${soonRes.body.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ dateTime: pastIso(1) });

      const cancelRes = await request(ctx.app)
        .post(`/api/bookings/${bookRes.body.id}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(cancelRes.status).toBe(400);
      expect(cancelRes.body.error).toMatch(/started|passed/i);
    });
  });
});

