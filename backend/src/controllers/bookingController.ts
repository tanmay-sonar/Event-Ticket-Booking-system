import { NextFunction, Response } from 'express';
import { UnauthorizedError } from '../domain/errors';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { BookingService } from '../services/bookingService';

/**
 * BookingController owns the HTTP layer for /api/bookings.
 * Parsing, response shaping, and status codes live here.
 * Business logic stays in BookingService.
 */
export interface BookingController {
  myBookings(req: AuthenticatedRequest, res: Response, next: NextFunction): void;
  cancel(req: AuthenticatedRequest, res: Response, next: NextFunction): void;
}

export function createBookingController(bookingService: BookingService): BookingController {
  return {
    myBookings(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
      try {
        if (!req.user) {
          throw new UnauthorizedError();
        }
        const bookings = bookingService.getUserBookings(req.user.userId);
        res.status(200).json({ bookings });
      } catch (err) {
        next(err);
      }
    },

    cancel(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
      try {
        if (!req.user) {
          throw new UnauthorizedError();
        }
        const booking = bookingService.cancelBooking(req.user.userId, String(req.params.id));
        res.status(200).json(booking);
      } catch (err) {
        next(err);
      }
    },
  };
}
