import bcrypt from 'bcrypt';
import type { NextFunction, Request, Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { AppError } from '../middleware/errorHandler.js';
import type { UserRepository } from '../repositories/userRepository.js';
import { revokeToken, signAuthToken } from '../services/tokenService.js';
import { toSafeUser } from '../types/auth.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function createAuthController(userRepository: UserRepository) {
  return {
    async login(req: Request, res: Response, next: NextFunction): Promise<void> {
      try {
        const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
        const password = typeof req.body?.password === 'string' ? req.body.password : '';
        const rememberMe = Boolean(req.body?.rememberMe);

        if (!rawEmail) {
          next(new AppError('Email address is required.', 400, 'VALIDATION_ERROR'));
          return;
        }

        if (!EMAIL_REGEX.test(rawEmail)) {
          next(new AppError('Please enter a valid email address.', 400, 'VALIDATION_ERROR'));
          return;
        }

        if (!password) {
          next(new AppError('Password is required.', 400, 'VALIDATION_ERROR'));
          return;
        }

        const user = await userRepository.findByEmail(rawEmail);
        if (!user) {
          next(new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS'));
          return;
        }

        const isPasswordValid = await bcrypt.compare(password, user.password_hash);
        if (!isPasswordValid) {
          next(new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS'));
          return;
        }

        if (user.status !== 'active') {
          next(
            new AppError(
              'Your account is currently inactive. Please contact an administrator.',
              403,
              'ACCOUNT_INACTIVE'
            )
          );
          return;
        }

        const { token, expiresIn } = signAuthToken(
          { id: user.id, email: user.email, role: user.role },
          rememberMe
        );

        res.status(200).json({
          success: true,
          message: 'Authentication successful.',
          data: {
            token,
            expiresIn,
            rememberMe,
            user: toSafeUser(user),
          },
        });
      } catch (error) {
        next(error);
      }
    },

    async logout(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
      try {
        if (req.authToken?.jti) {
          revokeToken(req.authToken.jti, req.authToken.exp);
        }

        res.status(200).json({
          success: true,
          message: 'Logged out successfully.',
        });
      } catch (error) {
        next(error);
      }
    },

    async me(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
      try {
        if (!req.user) {
          next(new AppError('Authentication required.', 401, 'UNAUTHORIZED'));
          return;
        }

        res.status(200).json({
          success: true,
          data: {
            user: req.user,
          },
        });
      } catch (error) {
        next(error);
      }
    },
  };
}
