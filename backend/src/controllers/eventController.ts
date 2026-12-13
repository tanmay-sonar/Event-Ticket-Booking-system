import { NextFunction, Request, Response } from 'express';
import { UnauthorizedError } from '../domain/errors';
import { parseEventSort, parsePagination } from '../domain/pagination';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { BookingService } from '../services/bookingService';
import { EventService } from '../services/eventService';

/**
 * EventController owns the HTTP layer for events and the book/add-seats
 * sub-actions that live under /api/events.
 * Parsing, response shaping, and status codes live here.
 * Business logic stays in EventService / BookingService.
 */
export interface EventController {
  list(req: AuthenticatedRequest, res: Response, next: NextFunction): void;
  search(req: AuthenticatedRequest, res: Response, next: NextFunction): void;
  create(req: Request, res: Response, next: NextFunction): void;
  update(req: Request, res: Response, next: NextFunction): void;
  remove(req: Request, res: Response, next: NextFunction): void;
  addSeats(req: Request, res: Response, next: NextFunction): void;
  book(req: AuthenticatedRequest, res: Response, next: NextFunction): void;
}

export function createEventController(
  eventService: EventService,
  bookingService: BookingService
): EventController {
  return {
    list(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
      try {
        const includePast = req.query.includePast === 'true' && req.user?.role === 'admin';
        const pagination = parsePagination(req.query.page, req.query.limit);
        const { sortBy, sortOrder } = parseEventSort(req.query.sortBy, req.query.sortOrder);
        const result = eventService.getUpcomingEvents(includePast, pagination, sortBy, sortOrder);
        res.status(200).json({
          events: result.items,
          total: result.total,
          page: result.page,
          limit: result.limit,
          totalPages: result.totalPages,
        });
      } catch (err) {
        next(err);
      }
    },

    search(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
      try {
        const parseOptionalNum = (val: unknown): number | undefined => {
          if (val === undefined || val === '') return undefined;
          return Number(val);
        };

        const pagination = parsePagination(req.query.page, req.query.limit);
        const { sortBy, sortOrder } = parseEventSort(req.query.sortBy, req.query.sortOrder);

        const result = eventService.searchEvents(
          {
            name: typeof req.query.name === 'string' ? req.query.name : undefined,
            venue: typeof req.query.venue === 'string' ? req.query.venue : undefined,
            category: typeof req.query.category === 'string' ? req.query.category : undefined,
            startDate:
              typeof req.query.startDate === 'string' ? req.query.startDate : undefined,
            endDate: typeof req.query.endDate === 'string' ? req.query.endDate : undefined,
            minPrice: parseOptionalNum(req.query.minPrice),
            maxPrice: parseOptionalNum(req.query.maxPrice),
            includePast: req.query.includePast === 'true' && req.user?.role === 'admin',
          },
          pagination,
          sortBy,
          sortOrder
        );
        res.status(200).json({
          events: result.items,
          total: result.total,
          page: result.page,
          limit: result.limit,
          totalPages: result.totalPages,
        });
      } catch (err) {
        next(err);
      }
    },

    create(req: Request, res: Response, next: NextFunction): void {
      try {
        const event = eventService.createEvent(req.body ?? {});
        res.status(201).json(event);
      } catch (err) {
        next(err);
      }
    },

    update(req: Request, res: Response, next: NextFunction): void {
      try {
        const event = eventService.updateEvent(String(req.params.id), req.body ?? {});
        res.status(200).json(event);
      } catch (err) {
        next(err);
      }
    },

    remove(req: Request, res: Response, next: NextFunction): void {
      try {
        eventService.deleteEvent(String(req.params.id));
        res.status(200).json({ message: 'Event deleted successfully' });
      } catch (err) {
        next(err);
      }
    },

    addSeats(req: Request, res: Response, next: NextFunction): void {
      try {
        const updatedEvent = eventService.addSeats(String(req.params.id), req.body?.seats);
        res.status(200).json(updatedEvent);
      } catch (err) {
        next(err);
      }
    },

    book(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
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
    },
  };
}
