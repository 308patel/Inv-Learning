import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/user.model';
import { UserRole } from '../constants/enums';

export interface AuthenticatedRequest extends Request {
  user?: User;
}

export const authenticate = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        status: 401,
        message: 'Unauthorized',
        error: 'Authorization header is missing or malformed'
      });
      return;
    }

    const token = authHeader.split(' ')[1];
    const jwtSecret = process.env.JWT_SECRET || 'super_secret_music_key';

    const decoded = jwt.verify(token, jwtSecret) as { id: number };

    // Fetch user and make sure they exist
    const user = await User.findByPk(decoded.id, {
      attributes: ['id', 'name', 'email', 'role']
    });

    if (!user) {
      res.status(401).json({
        status: 401,
        message: 'Unauthorized',
        error: 'User associated with this token no longer exists'
      });
      return;
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({
      status: 401,
      message: 'Unauthorized',
      error: 'Invalid or expired token'
    });
  }
};

export const authorize = (...roles: UserRole[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      res.status(401).json({
        status: 401,
        message: 'Unauthorized',
        error: 'Authentication required'
      });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        status: 403,
        message: 'Forbidden',
        error: 'You do not have permission to perform this action'
      });
      return;
    }

    next();
  };
};
