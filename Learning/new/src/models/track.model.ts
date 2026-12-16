import { Model, DataTypes } from 'sequelize';
import { sequelize } from '../config/database';

export class Track extends Model {
  declare id: number;
  declare title: string;
  declare duration: number;
  declare audioUrl: string;
  declare coverUrl: string | null;
  declare genre: string | null;
  declare artistId: number;
  declare albumId: number | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

Track.init({
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  duration: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  audioUrl: {
    type: DataTypes.STRING,
    allowNull: false
  },
  coverUrl: {
    type: DataTypes.STRING,
    allowNull: true
  },
  genre: {
    type: DataTypes.STRING,
    allowNull: true
  },
  artistId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  albumId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'albums',
      key: 'id'
    }
  }
}, {
  sequelize,
  tableName: 'tracks'
});
