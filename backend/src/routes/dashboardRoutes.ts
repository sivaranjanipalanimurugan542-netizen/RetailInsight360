import { Router, type Response } from 'express';
import {
  authorize,
  createAuthenticateMiddleware,
  type AuthenticatedRequest,
} from '../middleware/authMiddleware.js';
import type { UserRepository } from '../repositories/userRepository.js';

export function createDashboardRouter(userRepository: UserRepository): Router {
  const router = Router();
  const authenticate = createAuthenticateMiddleware(userRepository);

  router.get(
    '/admin',
    authenticate,
    authorize('Admin'),
    (req: AuthenticatedRequest, res: Response) => {
      res.status(200).json({
        success: true,
        data: {
          scope: 'admin',
          welcomeMessage: `Welcome back, ${req.user?.name}`,
          user: req.user,
          modules: [
            { id: 'overview', name: 'Executive Overview', moduleNumber: 1, status: 'active' },
            { id: 'stores', name: 'Store Management', moduleNumber: 2, status: 'planned' },
            { id: 'datasets', name: 'Dataset Management', moduleNumber: 3, status: 'planned' },
            { id: 'sales', name: 'Sales Analytics', moduleNumber: 4, status: 'planned' },
            { id: 'financial', name: 'Financial Analytics', moduleNumber: 5, status: 'planned' },
            { id: 'inventory', name: 'Inventory Analytics', moduleNumber: 6, status: 'planned' },
            { id: 'operations', name: 'Operational Performance', moduleNumber: 7, status: 'planned' },
            { id: 'reports', name: 'BI Reports', moduleNumber: 8, status: 'planned' },
            { id: 'users', name: 'User Management', moduleNumber: 9, status: 'planned' },
            { id: 'settings', name: 'System Settings', moduleNumber: 10, status: 'planned' },
          ],
        },
      });
    }
  );

  router.get(
    '/manager',
    authenticate,
    authorize('Manager', 'Admin'),
    (req: AuthenticatedRequest, res: Response) => {
      res.status(200).json({
        success: true,
        data: {
          scope: 'manager',
          welcomeMessage: `Welcome back, ${req.user?.name}`,
          user: req.user,
          modules: [
            { id: 'business-dashboard', name: 'Business Dashboard', moduleNumber: 1, status: 'active' },
            { id: 'sales', name: 'Sales Analytics', moduleNumber: 4, status: 'planned' },
            { id: 'financial', name: 'Financial Analytics', moduleNumber: 5, status: 'planned' },
            { id: 'inventory', name: 'Inventory Analytics', moduleNumber: 6, status: 'planned' },
            { id: 'operations', name: 'Operational Performance', moduleNumber: 7, status: 'planned' },
            { id: 'reports', name: 'Reports', moduleNumber: 8, status: 'planned' },
          ],
        },
      });
    }
  );

  return router;
}
