import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import {
  createTestContext,
  createUserAndToken,
  futureIso,
  pastIso,
  TestContext,
} from './helpers/testApp';

describe('Events API (/api/events)', () => {
  let ctx: TestContext;
  let adminToken: string;
  let userToken: string;

  const sampleEvent = () => ({
    eventCode: 'CONCERT-101',
    name: 'Midnight Symphony',
    venue: 'Grand Opera House',
    category: 'concert',
    dateTime: futureIso(10),
    ticketPrice: 75.5,
    seatsAvailable: 120,
  });

  beforeEach(async () => {
    ctx = createTestContext();
    adminToken = (await createUserAndToken(ctx.app, { email: 'admin@test.com', isAdmin: true }))
      .token;
    userToken = (await createUserAndToken(ctx.app, { email: 'user@test.com', isAdmin: false }))
      .token;
  });

  afterEach(() => {
    ctx.cleanup();
  });

  describe('Authentication & Authorization', () => {
    it('rejects unauthenticated requests to protected event endpoints with 401', async () => {
      const listRes = await request(ctx.app).get('/api/events');
      expect(listRes.status).toBe(401);

      const searchRes = await request(ctx.app).get('/api/events/search?name=symphony');
      expect(searchRes.status).toBe(401);

      const createRes = await request(ctx.app).post('/api/events').send(sampleEvent());
      expect(createRes.status).toBe(401);
    });

    it('forbids non-admin users from creating, updating, or deleting events (403)', async () => {
      const created = await request(ctx.app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(sampleEvent());
      const eventId = created.body.id;

      const postForbidden = await request(ctx.app)
        .post('/api/events')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ ...sampleEvent(), eventCode: 'USER-TRY' });
      expect(postForbidden.status).toBe(403);

      const putForbidden = await request(ctx.app)
        .put(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ name: 'Hacked' });
      expect(putForbidden.status).toBe(403);

      const deleteForbidden = await request(ctx.app)
        .delete(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(deleteForbidden.status).toBe(403);
    });
  });

  describe('POST /api/events', () => {
    it('allows admin to create an event with all required fields', async () => {
      const payload = sampleEvent();
      const res = await request(ctx.app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(payload);

      expect(res.status).toBe(201);
      expect(res.body).toMatchObject(payload);
      expect(res.body.id).toEqual(expect.any(String));
    });

    it('rejects duplicate event codes with 409 Conflict', async () => {
      await request(ctx.app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(sampleEvent());

      const dupRes = await request(ctx.app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...sampleEvent(), name: 'Another Concert' });

      expect(dupRes.status).toBe(409);
      expect(dupRes.body.error).toMatch(/event code/i);
    });

    it('rejects negative price, negative seats, or invalid dateTime with 400', async () => {
      const badPrice = await request(ctx.app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...sampleEvent(), ticketPrice: -10 });
      expect(badPrice.status).toBe(400);

      const badSeats = await request(ctx.app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...sampleEvent(), seatsAvailable: -5 });
      expect(badSeats.status).toBe(400);

      const badDate = await request(ctx.app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...sampleEvent(), dateTime: 'not-a-date' });
      expect(badDate.status).toBe(400);
    });
  });

  describe('GET /api/events', () => {
    it('returns only upcoming events sorted ascending by dateTime', async () => {
      await request(ctx.app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...sampleEvent(), eventCode: 'PAST-1', name: 'Past Show', dateTime: pastIso(2) });

      await request(ctx.app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...sampleEvent(), eventCode: 'FUT-2', name: 'Later Show', dateTime: futureIso(20) });

      await request(ctx.app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...sampleEvent(), eventCode: 'FUT-1', name: 'Soon Show', dateTime: futureIso(5) });

      const res = await request(ctx.app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.events).toHaveLength(2);
      expect(res.body.events.map((e: { eventCode: string }) => e.eventCode)).toEqual([
        'FUT-1',
        'FUT-2',
      ]);
    });
  });

  describe('GET /api/events/search', () => {
    beforeEach(async () => {
      const seed = [
        {
          eventCode: 'CON-1',
          name: 'Jazz Nights',
          venue: 'Blue Note Club',
          category: 'concert',
          dateTime: futureIso(5),
          ticketPrice: 45,
          seatsAvailable: 60,
        },
        {
          eventCode: 'CONF-1',
          name: 'Cloud Summit 2026',
          venue: 'Metro Convention Center',
          category: 'conference',
          dateTime: futureIso(15),
          ticketPrice: 199,
          seatsAvailable: 300,
        },
        {
          eventCode: 'SPT-1',
          name: 'Champions Cup Final',
          venue: 'National Stadium',
          category: 'sports',
          dateTime: futureIso(30),
          ticketPrice: 120,
          seatsAvailable: 500,
        },
      ];

      for (const ev of seed) {
        await request(ctx.app)
          .post('/api/events')
          .set('Authorization', `Bearer ${adminToken}`)
          .send(ev);
      }
    });

    it('filters events by name, venue, category, price range, and date range', async () => {
      const byCategory = await request(ctx.app)
        .get('/api/events/search?category=concert')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byCategory.status).toBe(200);
      expect(byCategory.body.events).toHaveLength(1);
      expect(byCategory.body.events[0].eventCode).toBe('CON-1');

      const byVenue = await request(ctx.app)
        .get('/api/events/search?venue=Stadium')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byVenue.body.events).toHaveLength(1);
      expect(byVenue.body.events[0].eventCode).toBe('SPT-1');

      const byPrice = await request(ctx.app)
        .get('/api/events/search?minPrice=100&maxPrice=150')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byPrice.body.events).toHaveLength(1);
      expect(byPrice.body.events[0].eventCode).toBe('SPT-1');

      const byDate = await request(ctx.app)
        .get(`/api/events/search?startDate=${futureIso(10)}&endDate=${futureIso(20)}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(byDate.body.events).toHaveLength(1);
      expect(byDate.body.events[0].eventCode).toBe('CONF-1');

      const byName = await request(ctx.app)
        .get('/api/events/search?name=cloud')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byName.body.events).toHaveLength(1);
      expect(byName.body.events[0].eventCode).toBe('CONF-1');
    });
  });

  describe('PUT /api/events/:id & DELETE /api/events/:id', () => {
    it('updates an event while enforcing unique event codes across other events', async () => {
      const e1 = await request(ctx.app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...sampleEvent(), eventCode: 'CODE-A' });
      const e2 = await request(ctx.app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...sampleEvent(), eventCode: 'CODE-B', name: 'Event B' });

      // Keeping its own eventCode is allowed
      const selfUpdate = await request(ctx.app)
        .put(`/api/events/${e1.body.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ eventCode: 'CODE-A', name: 'Updated Symphony', ticketPrice: 95 });
      expect(selfUpdate.status).toBe(200);
      expect(selfUpdate.body.name).toBe('Updated Symphony');
      expect(selfUpdate.body.ticketPrice).toBe(95);

      // Colliding with e2's eventCode must fail
      const conflictUpdate = await request(ctx.app)
        .put(`/api/events/${e1.body.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ eventCode: 'CODE-B' });
      expect(conflictUpdate.status).toBe(409);

      // Admin can delete e2
      const del = await request(ctx.app)
        .delete(`/api/events/${e2.body.id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(del.status).toBe(200);

      const afterList = await request(ctx.app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);
      expect(afterList.body.events).toHaveLength(1);
    });
  });
});

