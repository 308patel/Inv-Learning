import * as MessageInterface from "../Interface/MessageInterface.js";

export const sendMessage = async (req, res) => {
  const { groupId, text } = req.body;
  const userId = req.user.id;
  const result = await MessageInterface.sendMessage({
    groupId,
    text,
    senderId: userId,
  });
  return res.status(200).json(result);
};

export const retrieveMessages = async (req, res) => {
  const { groupId } = req.params;
  const result = await MessageInterface.retrieveMessages(groupId);
  return res.status(200).json(result);
};

export const deleteMessages = async (req, res) => {
  const { messageId } = req.params;
  const userId = req.user.id;
  const result = await MessageInterface.deleteMessages(messageId, userId);
  return res.status(200).json(result);
};
