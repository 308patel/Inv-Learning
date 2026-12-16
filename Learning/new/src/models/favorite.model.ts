import { Model, DataTypes } from 'sequelize';
import { sequelize } from '../config/database';

export class Favorite extends Model {
  declare userId: number;
  declare trackId: number;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

Favorite.init({
  userId: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    references: {
      model: 'users',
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
  tableName: 'favorites'
});
