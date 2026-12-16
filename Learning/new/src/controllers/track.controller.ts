import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import * as TrackInterface from '../interfaces/track.interface';
import { asyncHandler } from '../middlewares/async.middleware';

export const createTrack = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const artistId = req.user?.id;
  const data = await TrackInterface.createTrack(req.body, artistId!);
  res.status(201).json({
    status: 201,
    message: 'Track created successfully',
    data
  });
});

export const listTracks = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const data = await TrackInterface.listTracks(req.query);
  res.status(200).json({
    status: 200,
    message: 'Tracks retrieved successfully',
    data
  });
});

export const getTrackById = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const trackId = parseInt(req.params.id, 10);
  const data = await TrackInterface.getTrackById(trackId);
  res.status(200).json({
    status: 200,
    message: 'Track retrieved successfully',
    data
  });
});

export const updateTrack = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const trackId = parseInt(req.params.id, 10);
  const userId = req.user?.id;
  const role = req.user?.role;
  const data = await TrackInterface.updateTrack(trackId, req.body, userId!, role!);
  res.status(200).json({
    status: 200,
    message: 'Track updated successfully',
    data
  });
});

export const deleteTrack = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const trackId = parseInt(req.params.id, 10);
  const userId = req.user?.id;
  const role = req.user?.role;
  await TrackInterface.deleteTrack(trackId, userId!, role!);
  res.status(200).json({
    status: 200,
    message: 'Track deleted successfully',
    data: { id: trackId }
  });
});
