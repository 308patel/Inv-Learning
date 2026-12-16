import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import * as FavoriteInterface from '../interfaces/favorite.interface';
import { asyncHandler } from '../middlewares/async.middleware';

export const likeTrack = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const trackId = parseInt(req.params.trackId, 10);
  const userId = req.user?.id;
  const data = await FavoriteInterface.likeTrack(trackId, userId!);
  res.status(201).json({
    status: 201,
    message: 'Track liked successfully',
    data
  });
});

export const unlikeTrack = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const trackId = parseInt(req.params.trackId, 10);
  const userId = req.user?.id;
  await FavoriteInterface.unlikeTrack(trackId, userId!);
  res.status(200).json({
    status: 200,
    message: 'Track unliked successfully',
    data: { trackId }
  });
});

export const getFavorites = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  const data = await FavoriteInterface.getFavorites(userId!);
  res.status(200).json({
    status: 200,
    message: 'Favorite tracks retrieved successfully',
    data
  });
});
