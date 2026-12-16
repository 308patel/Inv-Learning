import User from "./User.js";
import Group from "./Group.js";
import UserGroup from "./UserGroup.js";
import Message from "./Messages.js";

// Define Associations
Group.belongsTo(User, { foreignKey: "createdBy", as: "creator" });
User.hasMany(Group, { foreignKey: "createdBy", as: "createdGroups" });

// Many-to-Many Group <-> User through UserGroup
Group.belongsToMany(User, {
  through: UserGroup,
  foreignKey: "groupId",
  otherKey: "userId",
  as: "members",
});

User.belongsToMany(Group, {
  through: UserGroup,
  foreignKey: "userId",
  otherKey: "groupId",
  as: "groups",
});

// Message Associations
Message.belongsTo(User, { foreignKey: "senderId" });
User.hasMany(Message, { foreignKey: "senderId" });

Message.belongsTo(Group, { foreignKey: "groupId" });
Group.hasMany(Message, { foreignKey: "groupId" });

export { User, Group, UserGroup, Message };
