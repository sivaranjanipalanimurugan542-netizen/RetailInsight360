import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import { testDatabaseConnection } from './config/database.js';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { mysqlUserRepository, type UserRepository } from './repositories/userRepository.js';
import { createAuthRouter } from './routes/authRoutes.js';
import { createDashboardRouter } from './routes/dashboardRoutes.js';

export interface AppDependencies {
  userRepository?: UserRepository;
  checkDatabase?: () => Promise<boolean>;
}

export function createApp(deps: AppDependencies = {}): Express {
  const app = express();
  const userRepository = deps.userRepository ?? mysqlUserRepository;
  const checkDatabase = deps.checkDatabase ?? testDatabaseConnection;

  app.use(helmet());
  app.use(
    cors({
      origin: env.frontendUrl,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', async (_req, res) => {
    try {
      await checkDatabase();
      res.status(200).json({
        success: true,
        status: 'ok',
        database: 'connected',
        timestamp: new Date().toISOString(),
      });
    } catch {
      res.status(503).json({
        success: false,
        status: 'degraded',
        database: 'disconnected',
        timestamp: new Date().toISOString(),
      });
    }
  });

  app.use('/api/auth', createAuthRouter(userRepository));
  app.use('/api/dashboard', createDashboardRouter(userRepository));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
