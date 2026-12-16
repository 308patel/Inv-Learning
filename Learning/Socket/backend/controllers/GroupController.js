import * as UserGroupInterface from "../Interface/UserGroupInterface.js";

export const createGroup = async (req, res) => {
  const result = await UserGroupInterface.createGroup({
    ...req.body,
    createdBy: req.user.id,
  });
  return res.status(200).json(result);
};

export const listMyGroups = async (req, res) => {
  const result = await UserGroupInterface.listMyGroups(req.user.id);
  return res.status(200).json(result);
};

export const showGroupDetails = async (req, res) => {
  const { groupId } = req.params;
  const result = await UserGroupInterface.showGroupDetails(groupId);
  return res.status(200).json(result);
};

export const joinGroup = async (req, res) => {
  const userId = req.user.id;
  const { groupId } = req.params;
  const result = await UserGroupInterface.joinGroup({
    groupId,
    userId,
  });
  return res.status(200).json(result);
};

export const leaveGroup = async (req, res) => {
  const userId = req.user.id;
  const { groupId } = req.params;
  const result = await UserGroupInterface.leaveGroup({
    groupId,
    userId,
  });
  return res.status(200).json(result);
};

export const removeMember = async (req, res) => {
  const { groupId, memberId } = req.params;
  const result = await UserGroupInterface.removeMember({
    groupId,
    memberId,
  });
  return res.status(200).json(result);
};

export const deleteGroup = async (req, res) => {
  const { groupId } = req.params;
  const userId = req.user.id;
  const result = await UserGroupInterface.deleteGroup(groupId, userId);
  return res.status(200).json(result);
};
