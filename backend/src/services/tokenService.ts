import crypto from 'node:crypto';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env.js';
import type { AuthTokenPayload, UserRole } from '../types/auth.js';

const revokedTokens = new Map<string, number>();

function pruneExpiredRevocations(): void {
  const nowSeconds = Math.floor(Date.now() / 1000);
  for (const [jti, exp] of revokedTokens.entries()) {
    if (exp <= nowSeconds) {
      revokedTokens.delete(jti);
    }
  }
}

export function signAuthToken(
  user: { id: number; email: string; role: UserRole },
  rememberMe = false
): { token: string; expiresIn: string } {
  const expiresIn = rememberMe ? env.jwt.rememberExpiresIn : env.jwt.expiresIn;
  const payload: AuthTokenPayload = {
    sub: user.id,
    email: user.email,
    role: user.role,
    jti: crypto.randomUUID(),
  };

  const options: SignOptions = {
    expiresIn: expiresIn as SignOptions['expiresIn'],
  };

  const token = jwt.sign(payload, env.jwt.secret, options);
  return { token, expiresIn };
}

export function verifyAuthToken(token: string): AuthTokenPayload {
  const decoded = jwt.verify(token, env.jwt.secret) as unknown as AuthTokenPayload;
  if (!decoded || typeof decoded.sub !== 'number' || !decoded.jti) {
    throw new Error('Malformed token payload');
  }
  if (isTokenRevoked(decoded.jti)) {
    const err = new Error('Token has been revoked');
    err.name = 'TokenRevokedError';
    throw err;
  }
  return decoded;
}

export function revokeToken(jti: string, exp?: number): void {
  pruneExpiredRevocations();
  const fallbackExp = Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60;
  revokedTokens.set(jti, exp ?? fallbackExp);
}

export function isTokenRevoked(jti: string): boolean {
  pruneExpiredRevocations();
  return revokedTokens.has(jti);
}

export function clearRevokedTokensForTests(): void {
  revokedTokens.clear();
}
