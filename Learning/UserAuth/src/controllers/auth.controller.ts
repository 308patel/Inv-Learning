import { Request, Response, NextFunction } from 'express';
import authService, { AppError } from '../services/auth.service';
import { AuthenticatedRequest } from '../types';

class AuthController {
  // ── POST /auth/register ────────────────────────────
  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { firstName, lastName, email, password } = req.body;
      const result = await authService.register({ firstName, lastName, email, password });

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }

  // ── POST /auth/login ──────────────────────────────
  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, password } = req.body;
      const result = await authService.login(email, password);

      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }

  // ── POST /auth/refresh ────────────────────────────
  async refresh(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { refreshToken } = req.body;
      if (!refreshToken) {
        throw new AppError('Refresh token is required', 400);
      }

      const tokens = await authService.refreshTokens(refreshToken);

      res.status(200).json({
        success: true,
        message: 'Tokens refreshed successfully',
        data: { tokens },
      });
    } catch (err) {
      next(err);
    }
  }

  // ── POST /auth/logout ─────────────────────────────
  async logout(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { refreshToken } = req.body;
      if (refreshToken) {
        await authService.logout(refreshToken);
      }

      res.status(200).json({
        success: true,
        message: 'Logged out successfully',
      });
    } catch (err) {
      next(err);
    }
  }

  // ── POST /auth/logout-all ─────────────────────────
  async logoutAll(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new AppError('Unauthorized', 401);
      }

      await authService.logoutAll(req.user.userId);

      res.status(200).json({
        success: true,
        message: 'All sessions revoked',
      });
    } catch (err) {
      next(err);
    }
  }

  // ── GET /auth/profile ─────────────────────────────
  async getProfile(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new AppError('Unauthorized', 401);
      }

      const user = await authService.getProfile(req.user.userId);

      res.status(200).json({
        success: true,
        message: 'Profile fetched',
        data: { user },
      });
    } catch (err) {
      next(err);
    }
  }

  // ── PUT /auth/change-password ─────────────────────
  async changePassword(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new AppError('Unauthorized', 401);
      }

      const { currentPassword, newPassword } = req.body;
      await authService.changePassword(req.user.userId, currentPassword, newPassword);

      res.status(200).json({
        success: true,
        message: 'Password changed successfully. Please login again.',
      });
    } catch (err) {
      next(err);
    }
  }
}

export default new AuthController();
