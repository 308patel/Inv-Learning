import { Favorite, Track, User } from '../models';
import { AppError } from '../utils/errors';

export const likeTrack = async (trackId: number, userId: number) => {
  const track = await Track.findByPk(trackId, { attributes: ['id'] });
  if (!track) {
    throw new AppError('Track not found', 404);
  }

  const existingFavorite = await Favorite.findOne({
    where: { userId, trackId },
    attributes: ['userId', 'trackId']
  });

  if (existingFavorite) {
    throw new AppError('Track already liked', 400);
  }

  const link = await Favorite.create({
    userId,
    trackId
  });

  return link;
};

export const unlikeTrack = async (trackId: number, userId: number) => {
  const favorite = await Favorite.findOne({
    where: { userId, trackId }
  });

  if (!favorite) {
    throw new AppError('Track not liked yet', 404);
  }

  await favorite.destroy();
  return { trackId };
};

export const getFavorites = async (userId: number) => {
  const user = await User.findByPk(userId, {
    attributes: ['id'],
    include: [
      {
        model: Track,
        as: 'favoriteTracks',
        attributes: ['id', 'title', 'duration', 'audioUrl', 'coverUrl', 'genre', 'artistId', 'albumId'],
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

  if (!user) {
    throw new AppError('User not found', 404);
  }

  // TypeScript assertion: user is any or cast to include favoriteTracks
  const favoriteTracks = (user as any).favoriteTracks || [];
  return favoriteTracks;
};
