import { Request } from 'express';

// ─── User ───────────────────────────────────────────────
export interface IUser {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  isActive: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export type UserCreationAttributes = Pick<IUser, 'firstName' | 'lastName' | 'email' | 'password'>;

export interface UserPublic {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  isActive: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
}

// ─── Refresh Token ──────────────────────────────────────
export interface IRefreshToken {
  id: number;
  token: string;
  userId: number;
  expiresAt: Date;
  createdAt: Date;
}

// ─── JWT ────────────────────────────────────────────────
export interface JwtAccessPayload {
  userId: number;
  email: string;
}

export interface JwtRefreshPayload {
  userId: number;
  tokenId: number;
}

// ─── Request Extension ──────────────────────────────────
export interface AuthenticatedRequest extends Request {
  user?: JwtAccessPayload;
}

// ─── API Response ───────────────────────────────────────
export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: Record<string, string>[];
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginResponse {
  user: UserPublic;
  tokens: AuthTokens;
}
