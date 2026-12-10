import { NextFunction, Response, Router } from 'express';
import { UnauthorizedError } from '../domain/errors';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { BookingService } from '../services/bookingService';

export function createBookingRouter(
  bookingService: BookingService,
  authenticate: (req: AuthenticatedRequest, res: Response, next: NextFunction) => void
): Router {
  const router = Router();

  router.use(authenticate);

  router.get('/me', (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        throw new UnauthorizedError();
      }
      const bookings = bookingService.getUserBookings(req.user.userId);
      res.status(200).json({ bookings });
    } catch (err) {
      next(err);
    }
  });

  router.post('/:id/cancel', (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        throw new UnauthorizedError();
      }
      const booking = bookingService.cancelBooking(req.user.userId, String(req.params.id));
      res.status(200).json(booking);
    } catch (err) {
      next(err);
    }
  });

  return router;
}

