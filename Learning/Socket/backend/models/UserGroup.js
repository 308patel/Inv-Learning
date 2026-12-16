import { DataTypes } from "sequelize";
import { sequelize } from "../config/dbConfig.js";

const UserGroup = sequelize.define("UserGroup", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: "Users",
      key: "id",
    },
  },
  groupId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: "Groups",
      key: "id",
    },
  },
});

UserGroup.associate = () => {
  UserGroup.belongsTo(User, { foreignKey: "userId" });
  UserGroup.belongsTo(Group, { foreignKey: "groupId" });
};

export default UserGroup;
