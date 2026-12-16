import { Playlist, Track, PlaylistTrack, User } from '../models';
import { AppError } from '../utils/errors';

export const createPlaylist = async (payload: any, userId: number) => {
  const newPlaylist = await Playlist.create({
    name: payload.name,
    description: payload.description || null,
    userId
  });

  return newPlaylist;
};

export const listPlaylists = async (userId: number) => {
  const playlists = await Playlist.findAll({
    where: { userId },
    attributes: ['id', 'name', 'description', 'userId', 'createdAt']
  });

  return playlists;
};

export const getPlaylistById = async (id: number, userId: number) => {
  const playlist = await Playlist.findByPk(id, {
    attributes: ['id', 'name', 'description', 'userId', 'createdAt'],
    include: [
      {
        model: Track,
        as: 'tracks',
        attributes: ['id', 'title', 'duration', 'audioUrl', 'coverUrl', 'genre'],
        through: { attributes: [] },
        include: [
          {
            model: User,
            as: 'artist',
            attributes: ['id', 'name']
          }
        ]
      }
    ]
  });

  if (!playlist) {
    throw new AppError('Playlist not found', 404);
  }

  if (playlist.userId !== userId) {
    throw new AppError('Forbidden: Access denied to this playlist', 403);
  }

  return playlist;
};

export const addTrackToPlaylist = async (playlistId: number, trackId: number, userId: number) => {
  const playlist = await Playlist.findByPk(playlistId, {
    attributes: ['id', 'userId']
  });

  if (!playlist) {
    throw new AppError('Playlist not found', 404);
  }

  if (playlist.userId !== userId) {
    throw new AppError('Forbidden: Access denied to this playlist', 403);
  }

  const track = await Track.findByPk(trackId, { attributes: ['id'] });
  if (!track) {
    throw new AppError('Track not found', 404);
  }

  const existingAssociation = await PlaylistTrack.findOne({
    where: { playlistId, trackId },
    attributes: ['playlistId', 'trackId']
  });

  if (existingAssociation) {
    throw new AppError('Track already in playlist', 400);
  }

  const link = await PlaylistTrack.create({
    playlistId,
    trackId
  });

  return link;
};

export const removeTrackFromPlaylist = async (playlistId: number, trackId: number, userId: number) => {
  const playlist = await Playlist.findByPk(playlistId, {
    attributes: ['id', 'userId']
  });

  if (!playlist) {
    throw new AppError('Playlist not found', 404);
  }

  if (playlist.userId !== userId) {
    throw new AppError('Forbidden: Access denied to this playlist', 403);
  }

  const association = await PlaylistTrack.findOne({
    where: { playlistId, trackId }
  });

  if (!association) {
    throw new AppError('Track not in playlist', 404);
  }

  await association.destroy();
  return { playlistId, trackId };
};
