import { NextFunction, Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { BookingService } from '../services/bookingService';

/**
 * AdminController handles admin-only aggregate endpoints.
 * No business logic lives here — delegates entirely to BookingService.
 */
export interface AdminController {
  getStats(req: AuthenticatedRequest, res: Response, next: NextFunction): void;
}

export function createAdminController(bookingService: BookingService): AdminController {
  return {
    getStats(_req: AuthenticatedRequest, res: Response, next: NextFunction): void {
      try {
        const stats = bookingService.getAdminStats();
        res.status(200).json(stats);
      } catch (err) {
        next(err);
      }
    },
  };
}
