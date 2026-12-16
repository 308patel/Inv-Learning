import jwt from 'jsonwebtoken';
import { env } from '../config/env.config';
import { JwtAccessPayload, JwtRefreshPayload } from '../types';

// ─── Access Token ───────────────────────────────────────
export function generateAccessToken(payload: JwtAccessPayload): string {
  return jwt.sign(payload, env.jwt.accessSecret as jwt.Secret, {
    expiresIn: env.jwt.accessExpiry as any,
  });
}

export function verifyAccessToken(token: string): JwtAccessPayload {
  return jwt.verify(token, env.jwt.accessSecret as jwt.Secret) as JwtAccessPayload;
}

// ─── Refresh Token ──────────────────────────────────────
export function generateRefreshToken(payload: JwtRefreshPayload): string {
  return jwt.sign(payload, env.jwt.refreshSecret as jwt.Secret, {
    expiresIn: env.jwt.refreshExpiry as any,
  });
}

export function verifyRefreshToken(token: string): JwtRefreshPayload {
  return jwt.verify(token, env.jwt.refreshSecret as jwt.Secret) as JwtRefreshPayload;
}

// ─── Helpers ────────────────────────────────────────────
/**
 * Parse a duration string like "7d", "15m", "1h" into milliseconds.
 */
export function parseDurationToMs(duration: string): number {
  const match = duration.match(/^(\d+)([smhd])$/);
  if (!match) throw new Error(`Invalid duration format: ${duration}`);

  const value = parseInt(match[1], 10);
  const unit = match[2];

  const multipliers: Record<string, number> = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };

  return value * multipliers[unit];
}
