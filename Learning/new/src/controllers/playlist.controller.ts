import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import * as PlaylistInterface from '../interfaces/playlist.interface';
import { asyncHandler } from '../middlewares/async.middleware';

export const createPlaylist = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  const data = await PlaylistInterface.createPlaylist(req.body, userId!);
  res.status(201).json({
    status: 201,
    message: 'Playlist created successfully',
    data
  });
});

export const listPlaylists = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  const data = await PlaylistInterface.listPlaylists(userId!);
  res.status(200).json({
    status: 200,
    message: 'Playlists retrieved successfully',
    data
  });
});

export const getPlaylistById = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const playlistId = parseInt(req.params.id, 10);
  const userId = req.user?.id;
  const data = await PlaylistInterface.getPlaylistById(playlistId, userId!);
  res.status(200).json({
    status: 200,
    message: 'Playlist retrieved successfully',
    data
  });
});

export const addTrackToPlaylist = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const playlistId = parseInt(req.params.id, 10);
  const trackId = parseInt(req.body.trackId, 10);
  const userId = req.user?.id;
  const data = await PlaylistInterface.addTrackToPlaylist(playlistId, trackId, userId!);
  res.status(201).json({
    status: 201,
    message: 'Track added to playlist successfully',
    data
  });
});

export const removeTrackFromPlaylist = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const playlistId = parseInt(req.params.id, 10);
  const trackId = parseInt(req.params.trackId, 10);
  const userId = req.user?.id;
  await PlaylistInterface.removeTrackFromPlaylist(playlistId, trackId, userId!);
  res.status(200).json({
    status: 200,
    message: 'Track removed from playlist successfully',
    data: { playlistId, trackId }
  });
});
