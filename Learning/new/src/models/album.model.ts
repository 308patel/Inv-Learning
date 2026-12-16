import { Model, DataTypes } from 'sequelize';
import { sequelize } from '../config/database';

export class Album extends Model {
  declare id: number;
  declare title: string;
  declare coverUrl: string;
  declare artistId: number;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

Album.init({
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  coverUrl: {
    type: DataTypes.STRING,
    allowNull: false
  },
  artistId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  }
}, {
  sequelize,
  tableName: 'albums'
});
