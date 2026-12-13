/**
 * Zod schemas for all request bodies and query strings.
 * These are the single source of truth for input shape; they are used by the
 * validate() middleware and can also be imported for type inference.
 */
import { z } from 'zod';

// ── Auth ──────────────────────────────────────────────────────────────────────

export const RegisterBodySchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('A valid email address is required'),
  password: z.string().min(6, 'Password must be at least 6 characters long'),
  adminCode: z.string().optional(),
});

export const LoginBodySchema = z.object({
  email: z.string().min(1, 'Email is required'),
  password: z.string().min(1, 'Password is required'),
});

// ── Events ────────────────────────────────────────────────────────────────────

const VALID_CATEGORIES = ['concert', 'conference', 'sports', 'theatre'] as const;

export const CreateEventBodySchema = z.object({
  eventCode: z.string().min(1, 'Event code is required'),
  name: z.string().min(1, 'Event name is required'),
  description: z.string().optional(),
  venue: z.string().min(1, 'Venue is required'),
  category: z.enum(VALID_CATEGORIES, {
    errorMap: () => ({
      message: `Category must be one of: ${VALID_CATEGORIES.join(', ')}`,
    }),
  }),
  dateTime: z
    .string()
    .min(1, 'dateTime is required')
    .refine((v) => !Number.isNaN(new Date(v).getTime()), {
      message: 'dateTime must be a valid ISO date/time',
    }),
  ticketPrice: z
    .number({ invalid_type_error: 'ticketPrice must be a number' })
    .min(0, 'Ticket price must be a non-negative number'),
  seatsAvailable: z
    .number({ invalid_type_error: 'seatsAvailable must be a number' })
    .int('seatsAvailable must be a whole number')
    .min(0, 'seatsAvailable must be at least 0'),
});

/** All fields are optional on update; Zod partial keeps the same constraints. */
export const UpdateEventBodySchema = CreateEventBodySchema.partial();

export const AddSeatsBodySchema = z.object({
  seats: z
    .number({ invalid_type_error: 'seats must be a number' })
    .int('seats must be a whole number')
    .min(1, 'seats must be at least 1'),
});

// ── Bookings ──────────────────────────────────────────────────────────────────

export const BookTicketsBodySchema = z.object({
  tickets: z
    .number({ invalid_type_error: 'tickets must be a number' })
    .int('tickets must be a whole number')
    .min(1, 'tickets must be at least 1'),
});
