import { NextFunction, Request, Response } from 'express';
import { AuthService } from '../services/authService';

/**
 * AuthController owns the HTTP layer for authentication.
 * It parses request bodies, delegates to AuthService, and shapes responses.
 * No business logic lives here.
 */
export interface AuthController {
  register(req: Request, res: Response, next: NextFunction): Promise<void>;
  login(req: Request, res: Response, next: NextFunction): Promise<void>;
}

export function createAuthController(authService: AuthService): AuthController {
  return {
    async register(req: Request, res: Response, next: NextFunction): Promise<void> {
      try {
        const result = await authService.register(req.body ?? {});
        res.status(201).json(result);
      } catch (err) {
        next(err);
      }
    },

    async login(req: Request, res: Response, next: NextFunction): Promise<void> {
      try {
        const result = await authService.login(req.body ?? {});
        res.status(200).json(result);
      } catch (err) {
        next(err);
      }
    },
  };
}
