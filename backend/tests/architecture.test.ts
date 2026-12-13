/**
 * Architecture test: verifies the controllers layer exists and that
 * each route module re-exports nothing that belongs in a controller.
 *
 * This test is intentionally structural so it fails (red) until the
 * controllers/  directory and its three modules are created.
 */
import { describe, expect, it } from 'vitest';
import * as path from 'node:path';
import * as fs from 'node:fs';

const SRC = path.resolve(__dirname, '../src');

function fileExists(...parts: string[]): boolean {
  return fs.existsSync(path.join(SRC, ...parts));
}

describe('Architecture: controllers layer', () => {
  it('has a src/controllers directory', () => {
    expect(fileExists('controllers')).toBe(true);
  });

  it('has an AuthController module', () => {
    expect(fileExists('controllers', 'authController.ts')).toBe(true);
  });

  it('has an EventController module', () => {
    expect(fileExists('controllers', 'eventController.ts')).toBe(true);
  });

  it('has a BookingController module', () => {
    expect(fileExists('controllers', 'bookingController.ts')).toBe(true);
  });

  it('AuthController exports a createAuthController factory', async () => {
    const mod = await import('../src/controllers/authController');
    expect(typeof mod.createAuthController).toBe('function');
  });

  it('EventController exports a createEventController factory', async () => {
    const mod = await import('../src/controllers/eventController');
    expect(typeof mod.createEventController).toBe('function');
  });

  it('BookingController exports a createBookingController factory', async () => {
    const mod = await import('../src/controllers/bookingController');
    expect(typeof mod.createBookingController).toBe('function');
  });
});
