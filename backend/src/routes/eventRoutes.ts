import { NextFunction, Request, Response, Router } from 'express';
import { UnauthorizedError } from '../domain/errors';
import { AuthenticatedRequest, requireAdmin } from '../middleware/authMiddleware';
import { BookingService } from '../services/bookingService';
import { EventService } from '../services/eventService';

export function createEventRouter(
  eventService: EventService,
  bookingService: BookingService,
  authenticate: (req: AuthenticatedRequest, res: Response, next: NextFunction) => void
): Router {
  const router = Router();

  // All event endpoints are protected
  router.use(authenticate);

  router.get('/', (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const includePast = req.query.includePast === 'true' && req.user?.role === 'admin';
      const events = eventService.getUpcomingEvents(includePast);
      res.status(200).json({ events });
    } catch (err) {
      next(err);
    }
  });

  router.get('/search', (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const parseOptionalNum = (val: unknown): number | undefined => {
        if (val === undefined || val === '') return undefined;
        return Number(val);
      };

      const events = eventService.searchEvents({
        name: typeof req.query.name === 'string' ? req.query.name : undefined,
        venue: typeof req.query.venue === 'string' ? req.query.venue : undefined,
        category: typeof req.query.category === 'string' ? req.query.category : undefined,
        startDate: typeof req.query.startDate === 'string' ? req.query.startDate : undefined,
        endDate: typeof req.query.endDate === 'string' ? req.query.endDate : undefined,
        minPrice: parseOptionalNum(req.query.minPrice),
        maxPrice: parseOptionalNum(req.query.maxPrice),
        includePast: req.query.includePast === 'true' && req.user?.role === 'admin',
      });
      res.status(200).json({ events });
    } catch (err) {
      next(err);
    }
  });

  router.post('/', requireAdmin, (req: Request, res: Response, next: NextFunction) => {
    try {
      const event = eventService.createEvent(req.body ?? {});
      res.status(201).json(event);
    } catch (err) {
      next(err);
    }
  });

  router.put('/:id', requireAdmin, (req: Request, res: Response, next: NextFunction) => {
    try {
      const event = eventService.updateEvent(String(req.params.id), req.body ?? {});
      res.status(200).json(event);
    } catch (err) {
      next(err);
    }
  });

  router.delete('/:id', requireAdmin, (req: Request, res: Response, next: NextFunction) => {
    try {
      eventService.deleteEvent(String(req.params.id));
      res.status(200).json({ message: 'Event deleted successfully' });
    } catch (err) {
      next(err);
    }
  });

  router.post('/:id/book', (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        throw new UnauthorizedError();
      }
      const booking = bookingService.bookTickets(
        req.user.userId,
        String(req.params.id),
        req.body?.tickets
      );
      res.status(201).json(booking);
    } catch (err) {
      next(err);
    }
  });

  router.post('/:id/add-seats', requireAdmin, (req: Request, res: Response, next: NextFunction) => {
    try {
      const updatedEvent = eventService.addSeats(String(req.params.id), req.body?.seats);
      res.status(200).json(updatedEvent);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
