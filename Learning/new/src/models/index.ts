import { User } from './user.model';
import { Album } from './album.model';
import { Track } from './track.model';
import { Playlist } from './playlist.model';
import { PlaylistTrack } from './playlist-track.model';
import { Favorite } from './favorite.model';

// User <-> Album
User.hasMany(Album, { foreignKey: 'artistId', as: 'albums' });
Album.belongsTo(User, { foreignKey: 'artistId', as: 'artist' });

// User <-> Track (Artist tracks)
User.hasMany(Track, { foreignKey: 'artistId', as: 'tracks' });
Track.belongsTo(User, { foreignKey: 'artistId', as: 'artist' });

// Album <-> Track
Album.hasMany(Track, { foreignKey: 'albumId', as: 'tracks' });
Track.belongsTo(Album, { foreignKey: 'albumId', as: 'album' });

// User <-> Playlist
User.hasMany(Playlist, { foreignKey: 'userId', as: 'playlists' });
Playlist.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Playlist <-> Track (Many-to-Many via PlaylistTrack)
Playlist.belongsToMany(Track, {
  through: PlaylistTrack,
  foreignKey: 'playlistId',
  otherKey: 'trackId',
  as: 'tracks'
});
Track.belongsToMany(Playlist, {
  through: PlaylistTrack,
  foreignKey: 'trackId',
  otherKey: 'playlistId',
  as: 'playlists'
});

// User <-> Track (Many-to-Many via Favorite)
User.belongsToMany(Track, {
  through: Favorite,
  foreignKey: 'userId',
  otherKey: 'trackId',
  as: 'favoriteTracks'
});
Track.belongsToMany(User, {
  through: Favorite,
  foreignKey: 'trackId',
  otherKey: 'userId',
  as: 'favoritedBy'
});

export {
  User,
  Album,
  Track,
  Playlist,
  PlaylistTrack,
  Favorite
};
