import { Response, Router } from 'express';
import { createBookingController } from '../controllers/bookingController';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { BookingService } from '../services/bookingService';

export function createBookingRouter(
  bookingService: BookingService,
  authenticate: (req: AuthenticatedRequest, res: Response, next: Parameters<typeof authenticate>[2]) => void
): Router {
  const router = Router();
  const ctrl = createBookingController(bookingService);

  router.use(authenticate);

  router.get('/me', (req, res, next) =>
    ctrl.myBookings(req as AuthenticatedRequest, res, next)
  );
  router.post('/:id/cancel', (req, res, next) =>
    ctrl.cancel(req as AuthenticatedRequest, res, next)
  );

  return router;
}
