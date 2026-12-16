import { Album, User, Track } from '../models';
import { AppError } from '../utils/errors';

export const createAlbum = async (payload: any, artistId: number) => {
  const newAlbum = await Album.create({
    title: payload.title,
    coverUrl: payload.coverUrl,
    artistId
  });

  return newAlbum;
};

export const listAlbums = async () => {
  const albums = await Album.findAll({
    attributes: ['id', 'title', 'coverUrl', 'artistId', 'createdAt'],
    include: [
      {
        model: User,
        as: 'artist',
        attributes: ['id', 'name']
      }
    ]
  });

  return albums;
};

export const getAlbumById = async (id: number) => {
  const album = await Album.findByPk(id, {
    attributes: ['id', 'title', 'coverUrl', 'artistId', 'createdAt'],
    include: [
      {
        model: User,
        as: 'artist',
        attributes: ['id', 'name']
      },
      {
        model: Track,
        as: 'tracks',
        attributes: ['id', 'title', 'duration', 'audioUrl', 'coverUrl']
      }
    ]
  });

  if (!album) {
    throw new AppError('Album not found', 404);
  }

  return album;
};
