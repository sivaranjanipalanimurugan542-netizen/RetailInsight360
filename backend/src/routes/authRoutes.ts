import { Router } from 'express';
import { createAuthController } from '../controllers/authController.js';
import { createAuthenticateMiddleware } from '../middleware/authMiddleware.js';
import type { UserRepository } from '../repositories/userRepository.js';

export function createAuthRouter(userRepository: UserRepository): Router {
  const router = Router();
  const authenticate = createAuthenticateMiddleware(userRepository);
  const authController = createAuthController(userRepository);

  router.post('/login', authController.login);
  router.post('/logout', authenticate, authController.logout);
  router.get('/me', authenticate, authController.me);

  return router;
}
