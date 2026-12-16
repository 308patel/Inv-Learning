import { Model, DataTypes } from 'sequelize';
import { sequelize } from '../config/database';

export class PlaylistTrack extends Model {
  declare playlistId: number;
  declare trackId: number;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

PlaylistTrack.init({
  playlistId: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    references: {
      model: 'playlists',
      key: 'id'
    }
  },
  trackId: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    references: {
      model: 'tracks',
      key: 'id'
    }
  }
}, {
  sequelize,
  tableName: 'playlist_tracks'
});
