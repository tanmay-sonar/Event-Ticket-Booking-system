import { Response, Router } from 'express';
import { createEventController } from '../controllers/eventController';
import { AuthenticatedRequest, requireAdmin } from '../middleware/authMiddleware';
import { validateBody } from '../middleware/validate';
import {
  AddSeatsBodySchema,
  BookTicketsBodySchema,
  CreateEventBodySchema,
  UpdateEventBodySchema,
} from '../schemas';
import { BookingService } from '../services/bookingService';
import { EventService } from '../services/eventService';

export function createEventRouter(
  eventService: EventService,
  bookingService: BookingService,
  authenticate: (req: AuthenticatedRequest, res: Response, next: Parameters<typeof authenticate>[2]) => void
): Router {
  const router = Router();
  const ctrl = createEventController(eventService, bookingService);

  // All event endpoints require a valid JWT
  router.use(authenticate);

  router.get('/', (req, res, next) => ctrl.list(req as AuthenticatedRequest, res, next));
  router.get('/search', (req, res, next) => ctrl.search(req as AuthenticatedRequest, res, next));

  router.post(
    '/',
    requireAdmin,
    validateBody(CreateEventBodySchema),
    (req, res, next) => ctrl.create(req, res, next)
  );

  router.put(
    '/:id',
    requireAdmin,
    validateBody(UpdateEventBodySchema),
    (req, res, next) => ctrl.update(req, res, next)
  );

  router.delete('/:id', requireAdmin, (req, res, next) => ctrl.remove(req, res, next));

  router.post(
    '/:id/add-seats',
    requireAdmin,
    validateBody(AddSeatsBodySchema),
    (req, res, next) => ctrl.addSeats(req, res, next)
  );

  router.post(
    '/:id/book',
    validateBody(BookTicketsBodySchema),
    (req, res, next) => ctrl.book(req as AuthenticatedRequest, res, next)
  );

  return router;
}
