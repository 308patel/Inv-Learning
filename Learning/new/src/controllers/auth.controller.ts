import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import * as AuthInterface from '../interfaces/auth.interface';
import { asyncHandler } from '../middlewares/async.middleware';

export const register = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const data = await AuthInterface.register(req.body);
  res.status(201).json({
    status: 201,
    message: 'User registered successfully',
    data
  });
});

export const login = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const data = await AuthInterface.login(req.body);
  res.status(200).json({
    status: 200,
    message: 'Login successful',
    data
  });
});

export const getMe = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  const user = await AuthInterface.getUserById(userId!);
  res.status(200).json({
    status: 200,
    message: 'Profile retrieved successfully',
    data: user
  });
});

export const createArtist = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const data = await AuthInterface.createArtist(req.body);
  res.status(201).json({
    status: 201,
    message: 'Artist created successfully',
    data
  });
});

export const listArtists = asyncHandler(async (_req: AuthenticatedRequest, res: Response) => {
  const data = await AuthInterface.listArtists();
  res.status(200).json({
    status: 200,
    message: 'Artists retrieved successfully',
    data
  });
});

