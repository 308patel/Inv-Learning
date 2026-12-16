import { Op } from 'sequelize';
import { Track, User, Album } from '../models';
import { AppError } from '../utils/errors';

export const createTrack = async (payload: any, artistId: number) => {
  if (payload.albumId) {
    const album = await Album.findByPk(payload.albumId, {
      attributes: ['id', 'artistId']
    });
    if (!album) {
      throw new AppError('Album not found', 404);
    }
    if (album.artistId !== artistId) {
      throw new AppError('Forbidden: You can only add tracks to your own albums', 403);
    }
  }

  const newTrack = await Track.create({
    title: payload.title,
    duration: payload.duration,
    audioUrl: payload.audioUrl,
    coverUrl: payload.coverUrl || null,
    genre: payload.genre || null,
    artistId,
    albumId: payload.albumId || null
  });

  return newTrack;
};

export const listTracks = async (query: any) => {
  const { title, genre, artistId, albumId, limit, offset } = query;
  const whereClause: any = {};

  if (title) {
    whereClause.title = { [Op.like]: `%${title}%` };
  }
  if (genre) {
    whereClause.genre = { [Op.like]: `%${genre}%` };
  }
  if (artistId) {
    whereClause.artistId = parseInt(artistId, 10);
  }
  if (albumId) {
    whereClause.albumId = parseInt(albumId, 10);
  }

  const limitNum = parseInt(limit, 10) || 20;
  const offsetNum = parseInt(offset, 10) || 0;

  const { rows, count } = await Track.findAndCountAll({
    where: whereClause,
    attributes: ['id', 'title', 'duration', 'audioUrl', 'coverUrl', 'genre', 'artistId', 'albumId', 'createdAt'],
    include: [
      {
        model: User,
        as: 'artist',
        attributes: ['id', 'name']
      },
      {
        model: Album,
        as: 'album',
        attributes: ['id', 'title', 'coverUrl']
      }
    ],
    limit: limitNum,
    offset: offsetNum,
    order: [['createdAt', 'DESC']]
  });

  return { tracks: rows, total: count, limit: limitNum, offset: offsetNum };
};

export const getTrackById = async (id: number) => {
  const track = await Track.findByPk(id, {
    attributes: ['id', 'title', 'duration', 'audioUrl', 'coverUrl', 'genre', 'artistId', 'albumId', 'createdAt'],
    include: [
      {
        model: User,
        as: 'artist',
        attributes: ['id', 'name']
      },
      {
        model: Album,
        as: 'album',
        attributes: ['id', 'title', 'coverUrl']
      }
    ]
  });

  if (!track) {
    throw new AppError('Track not found', 404);
  }

  return track;
};

export const updateTrack = async (id: number, payload: any, userId: number, role: string) => {
  const track = await Track.findByPk(id);
  if (!track) {
    throw new AppError('Track not found', 404);
  }

  if (track.artistId !== userId && role !== 'admin') {
    throw new AppError('Forbidden: You can only update your own tracks', 403);
  }

  if (payload.albumId) {
    const album = await Album.findByPk(payload.albumId, {
      attributes: ['id', 'artistId']
    });
    if (!album) {
      throw new AppError('Album not found', 404);
    }
    if (album.artistId !== track.artistId && role !== 'admin') {
      throw new AppError('Forbidden: You can only assign tracks to your own albums', 403);
    }
  }

  await track.update({
    title: payload.title !== undefined ? payload.title : track.title,
    duration: payload.duration !== undefined ? payload.duration : track.duration,
    audioUrl: payload.audioUrl !== undefined ? payload.audioUrl : track.audioUrl,
    coverUrl: payload.coverUrl !== undefined ? payload.coverUrl : track.coverUrl,
    genre: payload.genre !== undefined ? payload.genre : track.genre,
    albumId: payload.albumId !== undefined ? payload.albumId : track.albumId
  });

  return track;
};

export const deleteTrack = async (id: number, userId: number, role: string) => {
  const track = await Track.findByPk(id);
  if (!track) {
    throw new AppError('Track not found', 404);
  }

  if (track.artistId !== userId && role !== 'admin') {
    throw new AppError('Forbidden: You can only delete your own tracks', 403);
  }

  await track.destroy();
  return { id };
};
