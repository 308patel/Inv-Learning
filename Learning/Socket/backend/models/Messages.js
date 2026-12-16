import { DataTypes } from "sequelize";
import { sequelize } from "../config/dbConfig.js";

const Message = sequelize.define("Message", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  text: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  senderId: {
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

Message.associate = () => {
  Message.belongsTo(User, { foreignKey: "senderId" });
  Message.belongsTo(Group, { foreignKey: "groupId" });
};

export default Message;
