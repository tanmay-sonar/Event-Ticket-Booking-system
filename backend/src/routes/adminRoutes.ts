import { Response, Router } from 'express';
import { createAdminController } from '../controllers/adminController';
import { AuthenticatedRequest, requireAdmin } from '../middleware/authMiddleware';
import { BookingService } from '../services/bookingService';

export function createAdminRouter(
  bookingService: BookingService,
  authenticate: (req: AuthenticatedRequest, res: Response, next: Parameters<typeof authenticate>[2]) => void
): Router {
  const router = Router();
  const ctrl = createAdminController(bookingService);

  router.use(authenticate);
  router.use(requireAdmin);

  router.get('/stats', (req, res, next) =>
    ctrl.getStats(req as AuthenticatedRequest, res, next)
  );

  return router;
}
