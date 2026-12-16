import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import * as AlbumInterface from '../interfaces/album.interface';
import { asyncHandler } from '../middlewares/async.middleware';

export const createAlbum = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const artistId = req.user?.id;
  const data = await AlbumInterface.createAlbum(req.body, artistId!);
  res.status(201).json({
    status: 201,
    message: 'Album created successfully',
    data
  });
});

export const listAlbums = asyncHandler(async (_req: AuthenticatedRequest, res: Response) => {
  const data = await AlbumInterface.listAlbums();
  res.status(200).json({
    status: 200,
    message: 'Albums retrieved successfully',
    data
  });
});

export const getAlbumById = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const albumId = parseInt(req.params.id, 10);
  const data = await AlbumInterface.getAlbumById(albumId);
  res.status(200).json({
    status: 200,
    message: 'Album retrieved successfully',
    data
  });
});
