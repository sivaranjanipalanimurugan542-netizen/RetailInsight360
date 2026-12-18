import type { NextFunction, Request, Response } from 'express';
import type { UserRepository } from '../repositories/userRepository.js';
import { verifyAuthToken } from '../services/tokenService.js';
import { toSafeUser, type AuthTokenPayload, type SafeUser, type UserRole } from '../types/auth.js';
import { AppError } from './errorHandler.js';

export interface AuthenticatedRequest extends Request {
  user?: SafeUser;
  authToken?: AuthTokenPayload;
}

export function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  return token.length > 0 ? token : null;
}

export function createAuthenticateMiddleware(userRepository: UserRepository) {
  return async function authenticate(
    req: AuthenticatedRequest,
    _res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const token = extractBearerToken(req);
      if (!token) {
        next(new AppError('Authentication required. Please sign in.', 401, 'UNAUTHORIZED'));
        return;
      }

      let payload: AuthTokenPayload;
      try {
        payload = verifyAuthToken(token);
      } catch (err) {
        const message =
          err instanceof Error && err.name === 'TokenExpiredError'
            ? 'Your session has expired. Please sign in again.'
            : 'Invalid or expired authentication token.';
        next(new AppError(message, 401, 'INVALID_TOKEN'));
        return;
      }

      const userRecord = await userRepository.findById(payload.sub);
      if (!userRecord) {
        next(new AppError('User account no longer exists.', 401, 'USER_NOT_FOUND'));
        return;
      }

      if (userRecord.status !== 'active') {
        next(new AppError('This user account is inactive. Contact an administrator.', 403, 'ACCOUNT_INACTIVE'));
        return;
      }

      req.user = toSafeUser(userRecord);
      req.authToken = payload;
      next();
    } catch (error) {
      next(error);
    }
  };
}

export function authorize(...allowedRoles: UserRole[]) {
  return function authorizeRole(
    req: AuthenticatedRequest,
    _res: Response,
    next: NextFunction
  ): void {
    if (!req.user) {
      next(new AppError('Authentication required.', 401, 'UNAUTHORIZED'));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(
        new AppError(
          'Access denied. You do not have permission to access this resource.',
          403,
          'FORBIDDEN'
        )
      );
      return;
    }

    next();
  };
}
