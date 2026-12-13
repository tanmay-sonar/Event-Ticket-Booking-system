import { Router } from 'express';
import { createAuthController } from '../controllers/authController';
import { AuthService } from '../services/authService';

export function createAuthRouter(authService: AuthService): Router {
  const router = Router();
  const ctrl = createAuthController(authService);

  router.post('/register', (req, res, next) => void ctrl.register(req, res, next));
  router.post('/login', (req, res, next) => void ctrl.login(req, res, next));

  return router;
}

