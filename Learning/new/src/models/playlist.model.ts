import { Model, DataTypes } from 'sequelize';
import { sequelize } from '../config/database';

export class Playlist extends Model {
  declare id: number;
  declare name: string;
  declare description: string | null;
  declare userId: number;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

Playlist.init({
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  }
}, {
  sequelize,
  tableName: 'playlists'
});
