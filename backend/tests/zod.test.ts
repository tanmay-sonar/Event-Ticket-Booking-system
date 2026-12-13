/**
 * Zod validation tests (RED): every endpoint must return 400 with a
 * field-level `fields` object when input does not match the schema.
 *
 * These tests fail until the Zod middleware and schemas are wired in.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createTestContext, createUserAndToken, futureIso, TestContext } from './helpers/testApp';

describe('Zod validation — field-level errors', () => {
  let ctx: TestContext;
  let adminToken: string;
  let userToken: string;

  beforeEach(async () => {
    ctx = createTestContext();
    adminToken = (await createUserAndToken(ctx.app, { email: 'admin@z.com', isAdmin: true })).token;
    userToken = (await createUserAndToken(ctx.app, { email: 'user@z.com', isAdmin: false })).token;
  });

  afterEach(() => ctx.cleanup());

  // ── Auth ────────────────────────────────────────────────────────────────────

  it('POST /api/auth/register — missing name returns fields.name error', async () => {
    const res = await request(ctx.app)
      .post('/api/auth/register')
      .send({ email: 'x@x.com', password: 'Password1!' });
    expect(res.status).toBe(400);
    expect(res.body.fields).toBeDefined();
    expect(res.body.fields.name).toBeTruthy();
  });

  it('POST /api/auth/register — invalid email returns fields.email error', async () => {
    const res = await request(ctx.app)
      .post('/api/auth/register')
      .send({ name: 'Alice', email: 'not-an-email', password: 'Password1!' });
    expect(res.status).toBe(400);
    expect(res.body.fields?.email).toBeTruthy();
  });

  it('POST /api/auth/register — short password returns fields.password error', async () => {
    const res = await request(ctx.app)
      .post('/api/auth/register')
      .send({ name: 'Alice', email: 'a@b.com', password: '123' });
    expect(res.status).toBe(400);
    expect(res.body.fields?.password).toBeTruthy();
  });

  it('POST /api/auth/login — missing password returns fields.password error', async () => {
    const res = await request(ctx.app)
      .post('/api/auth/login')
      .send({ email: 'a@b.com' });
    expect(res.status).toBe(400);
    expect(res.body.fields?.password).toBeTruthy();
  });

  // ── Events ──────────────────────────────────────────────────────────────────

  it('POST /api/events — missing required fields returns a fields map', async () => {
    const res = await request(ctx.app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Only Name' }); // missing eventCode, venue, category, dateTime, ticketPrice, seatsAvailable
    expect(res.status).toBe(400);
    expect(res.body.fields).toBeDefined();
    // At least eventCode and venue should appear
    expect(res.body.fields.eventCode ?? res.body.fields.venue).toBeTruthy();
  });

  it('POST /api/events — invalid category returns fields.category error', async () => {
    const res = await request(ctx.app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'X-1',
        name: 'Test',
        venue: 'Hall',
        category: 'rave',           // not in the allowed enum
        dateTime: futureIso(5),
        ticketPrice: 100,
        seatsAvailable: 50,
      });
    expect(res.status).toBe(400);
    expect(res.body.fields?.category).toBeTruthy();
  });

  it('POST /api/events — negative ticketPrice returns fields.ticketPrice error', async () => {
    const res = await request(ctx.app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'X-2',
        name: 'Test',
        venue: 'Hall',
        category: 'concert',
        dateTime: futureIso(5),
        ticketPrice: -5,
        seatsAvailable: 50,
      });
    expect(res.status).toBe(400);
    expect(res.body.fields?.ticketPrice).toBeTruthy();
  });

  it('PUT /api/events/:id — invalid dateTime returns fields.dateTime error', async () => {
    // Create a valid event first
    const created = await request(ctx.app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'UPD-1',
        name: 'Update Test',
        venue: 'Hall',
        category: 'theatre',
        dateTime: futureIso(10),
        ticketPrice: 200,
        seatsAvailable: 30,
      });
    expect(created.status).toBe(201);

    const res = await request(ctx.app)
      .put(`/api/events/${created.body.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ dateTime: 'not-a-date' });
    expect(res.status).toBe(400);
    expect(res.body.fields?.dateTime).toBeTruthy();
  });

  it('POST /api/events/:id/add-seats — seats must be a positive integer', async () => {
    const ev = await request(ctx.app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'SEATS-Z',
        name: 'Seats Test',
        venue: 'Arena',
        category: 'sports',
        dateTime: futureIso(5),
        ticketPrice: 500,
        seatsAvailable: 10,
      });

    const res = await request(ctx.app)
      .post(`/api/events/${ev.body.id}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: -3 });
    expect(res.status).toBe(400);
    expect(res.body.fields?.seats).toBeTruthy();
  });

  // ── Bookings ────────────────────────────────────────────────────────────────

  it('POST /api/events/:id/book — missing tickets returns fields.tickets error', async () => {
    const ev = await request(ctx.app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'BOOK-Z',
        name: 'Book Zod',
        venue: 'Hall',
        category: 'concert',
        dateTime: futureIso(5),
        ticketPrice: 100,
        seatsAvailable: 20,
      });

    const res = await request(ctx.app)
      .post(`/api/events/${ev.body.id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({});          // no tickets field
    expect(res.status).toBe(400);
    expect(res.body.fields?.tickets).toBeTruthy();
  });

  it('POST /api/events/:id/book — fractional tickets returns fields.tickets error', async () => {
    const ev = await request(ctx.app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'BOOK-Z2',
        name: 'Book Zod 2',
        venue: 'Hall',
        category: 'concert',
        dateTime: futureIso(5),
        ticketPrice: 100,
        seatsAvailable: 20,
      });

    const res = await request(ctx.app)
      .post(`/api/events/${ev.body.id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 1.5 });
    expect(res.status).toBe(400);
    expect(res.body.fields?.tickets).toBeTruthy();
  });
});
