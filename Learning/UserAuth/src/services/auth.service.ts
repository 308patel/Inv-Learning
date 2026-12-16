import { Op } from 'sequelize';
import { User, RefreshToken } from '../models';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  parseDurationToMs,
} from '../utils/jwt.util';
import { env } from '../config/env.config';
import { AuthTokens, LoginResponse, UserPublic } from '../types';

class AuthService {
  // ── Register ────────────────────────────────────────
  async register(data: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
  }): Promise<LoginResponse> {
    // Check if user already exists
    const existingUser = await User.findOne({ where: { email: data.email } });
    if (existingUser) {
      throw new AppError('A user with this email already exists', 409);
    }

    // Create user (password is hashed via model hook)
    const user = await User.create(data);

    // Generate tokens
    const tokens = await this.generateTokenPair(user.id, user.email);

    // Update last login
    await user.update({ lastLoginAt: new Date() });

    return {
      user: user.toPublic(),
      tokens,
    };
  }

  // ── Login ───────────────────────────────────────────
  async login(email: string, password: string): Promise<LoginResponse> {
    // Find user by email
    const user = await User.findOne({ where: { email } });
    if (!user) {
      throw new AppError('Invalid email or password', 401);
    }

    // Check if account is active
    if (!user.isActive) {
      throw new AppError('Account is deactivated. Contact support.', 403);
    }

    // Verify password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new AppError('Invalid email or password', 401);
    }

    // Generate tokens
    const tokens = await this.generateTokenPair(user.id, user.email);

    // Update last login
    await user.update({ lastLoginAt: new Date() });

    return {
      user: user.toPublic(),
      tokens,
    };
  }

  // ── Refresh Tokens ─────────────────────────────────
  async refreshTokens(oldRefreshToken: string): Promise<AuthTokens> {
    // Verify the refresh token JWT
    let payload;
    try {
      payload = verifyRefreshToken(oldRefreshToken);
    } catch {
      throw new AppError('Invalid or expired refresh token', 401);
    }

    // Find the token record in DB
    const storedToken = await RefreshToken.findByPk(payload.tokenId);
    if (!storedToken || storedToken.token !== oldRefreshToken) {
      // Possible token reuse attack — revoke all tokens for this user
      await RefreshToken.destroy({ where: { userId: payload.userId } });
      throw new AppError('Refresh token reuse detected. All sessions revoked.', 401);
    }

    // Check expiry
    if (storedToken.isExpired()) {
      await storedToken.destroy();
      throw new AppError('Refresh token expired', 401);
    }

    // Fetch user
    const user = await User.findByPk(payload.userId);
    if (!user || !user.isActive) {
      throw new AppError('User not found or deactivated', 401);
    }

    // Rotate: delete old token, create new pair
    await storedToken.destroy();
    return this.generateTokenPair(user.id, user.email);
  }

  // ── Logout ─────────────────────────────────────────
  async logout(refreshToken: string): Promise<void> {
    // Delete the specific refresh token
    await RefreshToken.destroy({ where: { token: refreshToken } });
  }

  // ── Logout All Sessions ────────────────────────────
  async logoutAll(userId: number): Promise<void> {
    await RefreshToken.destroy({ where: { userId } });
  }

  // ── Get Profile ────────────────────────────────────
  async getProfile(userId: number): Promise<UserPublic> {
    const user = await User.findByPk(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }
    return user.toPublic();
  }

  // ── Change Password ────────────────────────────────
  async changePassword(
    userId: number,
    currentPassword: string,
    newPassword: string
  ): Promise<void> {
    const user = await User.findByPk(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      throw new AppError('Current password is incorrect', 401);
    }

    await user.update({ password: newPassword }); // hook will hash it
    // Revoke all refresh tokens (force re-login on other devices)
    await RefreshToken.destroy({ where: { userId } });
  }

  // ── Private: Generate Token Pair ───────────────────
  private async generateTokenPair(userId: number, email: string): Promise<AuthTokens> {
    const accessToken = generateAccessToken({ userId, email });

    // Calculate expiry date
    const expiresAt = new Date(Date.now() + parseDurationToMs(env.jwt.refreshExpiry));

    // Create refresh token record first to get the ID
    const refreshTokenRecord = await RefreshToken.create({
      token: 'placeholder', // will be replaced
      userId,
      expiresAt,
    });

    // Generate the actual refresh token with the record ID
    const refreshToken = generateRefreshToken({
      userId,
      tokenId: refreshTokenRecord.id,
    });

    // Update the record with the actual token
    await refreshTokenRecord.update({ token: refreshToken });

    // Cleanup: remove expired tokens for this user
    await RefreshToken.destroy({
      where: {
        userId,
        expiresAt: { [Op.lt]: new Date() },
      },
    });

    return { accessToken, refreshToken };
  }
}

// ── Custom Error Class ────────────────────────────────
export class AppError extends Error {
  constructor(
    message: string,
    public statusCode: number
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export default new AuthService();
