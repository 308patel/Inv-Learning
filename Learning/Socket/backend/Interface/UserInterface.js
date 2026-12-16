import User from "../models/User.js";
import UserGroup from "../models/UserGroup.js";
import Group from "../models/Group.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export const createUser = async (user) => {
  try {
    const userExist = await User.findOne({ where: { email: user.email } });
    if (userExist) {
      return {
        status: 400,
        message: "User already exists",
        error: "User already exists"
      };
    }
    const hashPassword = await bcrypt.hash(user.password, 10);
    const newUser = await User.create({ ...user, password: hashPassword });
    return {
      status: 200,
      message: "User created successfully",
      data: newUser
    };
  } catch (error) {
    return {
      status: 500,
      message: error.message,
      error: error.message
    };
  }
};

export const loginUser = async (user) => {
  try {
    const userExist = await User.findOne({ where: { email: user.email } });
    if (!userExist) {
      return {
        status: 404,
        message: "User not found",
        error: "User not found"
      };
    }
    const isPasswordValid = await bcrypt.compare(
      user.password,
      userExist.password,
    );
    if (!isPasswordValid) {
      return {
        status: 401,
        message: "Invalid password",
        error: "Invalid password"
      };
    }
    const token = jwt.sign(
      { id: userExist.id, email: userExist.email },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      },
    );
    const { password, ...userWithoutPassword } = userExist.dataValues;
    return {
      status: 200,
      message: "Login successful",
      data: { ...userWithoutPassword, token }
    };
  } catch (error) {
    return {
      status: 500,
      message: error.message,
      error: error.message
    };
  }
};

export const loggedInUser = async (userId) => {
  try {
    console.log("<<<", userId);
    const user = await User.findOne({ where: { id: userId } });
    if (!user) {
      return {
        status: 404,
        message: "User not found",
        error: "User not found"
      };
    }
    const { password, ...userWithoutPassword } = user.dataValues;
    return {
      status: 200,
      message: "User fetched successfully",
      data: userWithoutPassword
    };
  } catch (error) {
    return {
      status: 500,
      message: error.message,
      error: error.message
    };
  }
};

export const viewProfile = async (userId, loggedInUser) => {
  try {
    const user = await User.findOne({ where: { id: userId } });
    if (!user) {
      return {
        status: 404,
        message: "User not found",
        error: "User not found"
      };
    }
    const { password, ...userWithoutPassword } = user.dataValues;
    const userGroups = await UserGroup.findAll({
      where: { userId },
      attributes: ["groupId"],
    });
    const loggedInUserGroups = await UserGroup.findAll({
      where: { userId: loggedInUser },
      attributes: ["groupId"],
    });

    const userGroupIds = userGroups.map((group) => group.groupId);
    const loggedInUserGroupIds = loggedInUserGroups.map(
      (group) => group.groupId,
    );
    const groups = userGroupIds.filter((group) =>
      loggedInUserGroupIds.includes(group),
    );

    const commonGroups = await Group.findAll({
      where: { id: groups },
      attributes: ["name", "id"],
    });
    return {
      status: 200,
      message: "Profile fetched successfully",
      data: { user: userWithoutPassword, commonGroups }
    };
  } catch (error) {
    return {
      status: 500,
      message: error.message,
      error: error.message
    };
  }
};
