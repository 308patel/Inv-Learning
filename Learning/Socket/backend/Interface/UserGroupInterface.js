import { sequelize } from "../config/dbConfig.js";
import { Group, Message, User, UserGroup } from "../models/index.js";

export const createGroup = async (body) => {
  try {
    const existingGroup = await Group.findOne({
      where: { name: body.name, createdBy: body.createdBy },
    });
    if (existingGroup) {
      return {
        status: 400,
        message: "Group already exists",
        error: "Group already exists",
      };
    }
    const group = await Group.create(body);
    return {
      status: 200,
      message: "Group created successfully",
      data: group,
    };
  } catch (error) {
    return {
      status: 500,
      message: error.message,
      error: error.message,
    };
  }
};

export const listMyGroups = async (userId) => {
  try {
    const groups = await UserGroup.findAll({ where: { userId } });
    if (groups.length < 1) {
      return {
        status: 404,
        message: "No groups found",
        error: "No groups found",
      };
    }
    return {
      status: 200,
      message: "Groups retrieved successfully",
      data: groups,
    };
  } catch (error) {
    return {
      status: 500,
      message: error.message,
      error: error.message,
    };
  }
};

export const showGroupDetails = async (id) => {
  try {
    const group = await Group.findByPk(id, {
      attributes: ["id", "name", "createdBy"],
      include: [
        {
          model: User,
          as: "members",
          attributes: ["id", "name"],
        },
      ],
    });
    if (!group) {
      return {
        status: 404,
        message: "Group not found",
        error: "Group not found",
      };
    }
    return {
      status: 200,
      message: "Group details retrieved successfully",
      data: group,
    };
  } catch (error) {
    return {
      status: 500,
      message: error.message,
      error: error.message,
    };
  }
};

export const joinGroup = async ({ userId, groupId }) => {
  try {
    const existingGroup = await Group.findByPk(groupId);
    if (!existingGroup) {
      return {
        status: 404,
        message: "Group not found",
        error: "Group not found",
      };
    }
    const existingUserGroup = await UserGroup.findOne({
      where: { userId, groupId },
    });
    if (existingUserGroup) {
      return {
        status: 400,
        message: "User already joined this group",
        error: "User already joined this group",
      };
    }
    const userGroup = await UserGroup.create({ userId, groupId });
    return {
      status: 200,
      message: "Group joined successfully",
      data: userGroup,
    };
  } catch (error) {
    return {
      status: 500,
      message: error.message,
      error: error.message,
    };
  }
};

export const leaveGroup = async ({ userId, groupId }) => {
  try {
    const existingGroup = await Group.findByPk(groupId);
    if (!existingGroup) {
      return {
        status: 404,
        message: "Group not found",
        error: "Group not found",
      };
    }
    const existingUserGroup = await UserGroup.findOne({
      where: { userId, groupId },
    });
    if (!existingUserGroup) {
      return {
        status: 400,
        message: "User not joined this group",
        error: "User not joined this group",
      };
    }
    await UserGroup.destroy({ where: { userId, groupId } });
    return {
      status: 200,
      message: "Group left successfully",
      data: { userId, groupId },
    };
  } catch (error) {
    return {
      status: 500,
      message: error.message,
      error: error.message,
    };
  }
};

export const removeMember = async ({ groupId, memberId }) => {
  try {
    const existingGroup = await Group.findOne({ where: { id: groupId } });
    if (!existingGroup) {
      return {
        status: 404,
        message: "Group not found",
        error: "Group not found",
      };
    }
    const existingUserGroup = await UserGroup.findOne({
      where: { userId: memberId, groupId },
    });
    if (!existingUserGroup) {
      return {
        status: 400,
        message: "User not joined this group",
        error: "User not joined this group",
      };
    }
    await UserGroup.destroy({
      where: { userId: memberId, groupId },
    });
    return {
      status: 200,
      message: "Member removed successfully",
      data: { groupId, memberId },
    };
  } catch (error) {
    return {
      status: 500,
      message: error.message,
      error: error.message,
    };
  }
};

export const deleteGroup = async (groupId, userId) => {
  try {
    const existingGroup = await Group.findByPk(groupId);
    if (!existingGroup) {
      return {
        status: 404,
        message: "Group not found",
        error: "Group not found",
      };
    }
    console.log(existingGroup.createdBy, userId);
    if (existingGroup.createdBy !== Number(userId)) {
      return {
        status: 403,
        message: "You are not authorized to delete this group",
        error: "You are not authorized to delete this group",
      };
    }
    const result = await sequelize.transaction(async (t) => {
      await Message.destroy({ where: { groupId } }, { transaction: t });
      await UserGroup.destroy({ where: { groupId } }, { transaction: t });
      await Group.destroy({ where: { id: groupId } }, { transaction: t });
    });
    return {
      status: 200,
      message: "Group deleted successfully",
      data: result,
    };
  } catch (error) {
    return {
      status: 500,
      message: error.message,
      error: error.message,
    };
  }
};
