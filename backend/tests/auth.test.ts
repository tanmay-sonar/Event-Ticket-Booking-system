import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createDatabase } from '../src/db/database';
import { createTestContext, TestContext } from './helpers/testApp';

describe('Auth API (/api/auth)', () => {
  let ctx: TestContext;

  beforeEach(() => {
    ctx = createTestContext();
  });

  afterEach(() => {
    ctx.cleanup();
  });

  describe('POST /api/auth/register', () => {
    it('registers a new standard user and returns a JWT token without passwordHash', async () => {
      const res = await request(ctx.app).post('/api/auth/register').send({
        name: 'Alice Johnson',
        email: 'alice@example.com',
        password: 'Password123!',
      });

      expect(res.status).toBe(201);
      expect(res.body.token).toEqual(expect.any(String));
      expect(res.body.user).toMatchObject({
        name: 'Alice Johnson',
        email: 'alice@example.com',
        role: 'user',
      });
      expect(res.body.user.id).toEqual(expect.any(String));
      expect(res.body.user.passwordHash).toBeUndefined();
      expect(res.body.user.password).toBeUndefined();
    });

    it('persists registered users to the SQLite database file on disk', async () => {
      await request(ctx.app).post('/api/auth/register').send({
        name: 'Persistent User',
        email: 'persist@example.com',
        password: 'Password123!',
      });

      // Open a brand new database handle to verify disk persistence
      const reopenedDb = createDatabase(ctx.dbPath);
      const row = reopenedDb.raw
        .prepare('SELECT email, role FROM users WHERE email = ?')
        .get('persist@example.com') as { email: string; role: string } | undefined;
      reopenedDb.close();

      expect(row).toEqual({ email: 'persist@example.com', role: 'user' });
    });

    it('does not allow self-promoting to admin without a valid adminCode', async () => {
      const res = await request(ctx.app).post('/api/auth/register').send({
        name: 'Sneaky User',
        email: 'sneaky@example.com',
        password: 'Password123!',
        role: 'admin',
      });

      expect(res.status).toBe(201);
      expect(res.body.user.role).toBe('user');
    });

    it('rejects duplicate email registration with 409 Conflict', async () => {
      await request(ctx.app).post('/api/auth/register').send({
        name: 'Alice',
        email: 'alice@example.com',
        password: 'Password123!',
      });

      const res = await request(ctx.app).post('/api/auth/register').send({
        name: 'Alice Clone',
        email: 'ALICE@example.com',
        password: 'Password123!',
      });

      expect(res.status).toBe(409);
      expect(res.body.error).toMatch(/already exists/i);
    });

    it('rejects invalid email or short password with 400 Bad Request', async () => {
      const badEmail = await request(ctx.app).post('/api/auth/register').send({
        name: 'Bad Email',
        email: 'not-an-email',
        password: 'Password123!',
      });
      expect(badEmail.status).toBe(400);

      const shortPassword = await request(ctx.app).post('/api/auth/register').send({
        name: 'Short Pass',
        email: 'short@example.com',
        password: '123',
      });
      expect(shortPassword.status).toBe(400);
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(ctx.app).post('/api/auth/register').send({
        name: 'Bob Smith',
        email: 'bob@example.com',
        password: 'SecretPassword1',
      });
    });

    it('logs in with valid credentials and returns JWT token', async () => {
      const res = await request(ctx.app).post('/api/auth/login').send({
        email: 'bob@example.com',
        password: 'SecretPassword1',
      });

      expect(res.status).toBe(200);
      expect(res.body.token).toEqual(expect.any(String));
      expect(res.body.user).toMatchObject({
        name: 'Bob Smith',
        email: 'bob@example.com',
        role: 'user',
      });
    });

    it('rejects wrong password with 401 Unauthorized', async () => {
      const res = await request(ctx.app).post('/api/auth/login').send({
        email: 'bob@example.com',
        password: 'WrongPassword',
      });

      expect(res.status).toBe(401);
      expect(res.body.error).toMatch(/invalid/i);
    });

    it('rejects missing credentials with 400 Bad Request', async () => {
      const res = await request(ctx.app).post('/api/auth/login').send({
        email: 'bob@example.com',
      });

      expect(res.status).toBe(400);
    });
  });
});

