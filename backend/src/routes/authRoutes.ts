import { Router } from 'express';
import { createAuthController } from '../controllers/authController';
import { validateBody } from '../middleware/validate';
import { LoginBodySchema, RegisterBodySchema } from '../schemas';
import { AuthService } from '../services/authService';

export function createAuthRouter(authService: AuthService): Router {
  const router = Router();
  const ctrl = createAuthController(authService);

  router.post(
    '/register',
    validateBody(RegisterBodySchema),
    (req, res, next) => void ctrl.register(req, res, next)
  );
  router.post(
    '/login',
    validateBody(LoginBodySchema),
    (req, res, next) => void ctrl.login(req, res, next)
  );

  return router;
}

