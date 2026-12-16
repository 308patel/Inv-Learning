import { Message, User } from "../models/index.js";

export const sendMessage = async (body) => {
  try {
    const message = await Message.create(body);
    return {
      status: 200,
      message: "Message sent successfully",
      data: message
    };
  } catch (error) {
    return {
      status: 500,
      message: error.message,
      error: error.message
    };
  }
};

export const retrieveMessages = async (groupId) => {
  try {
    const messages = await Message.findAll({
      where: { groupId },
      include: [{ model: User, attributes: ["id", "name"] }],
    });
    return {
      status: 200,
      message: "Messages retrieved successfully",
      data: messages
    };
  } catch (error) {
    return {
      status: 500,
      message: error.message,
      error: error.message
    };
  }
};

export const deleteMessages = async (messageId, userId) => {
  try {
    const message = await Message.findOne({ where: { id: messageId } });
    if (!message) {
      return {
        status: 404,
        message: "Message not found",
        error: "Message not found"
      };
    }
    if (message.senderId !== userId) {
      return {
        status: 400,
        message: "You are not authorized to delete this message",
        error: "You are not authorized to delete this message"
      };
    }
    const count = await Message.destroy({
      where: { id: messageId },
    });
    return {
      status: 200,
      message: "Message deleted successfully",
      data: count
    };
  } catch (error) {
    return {
      status: 500,
      message: error.message,
      error: error.message
    };
  }
};

export const registerSocketEvents = (socket, io) => {
  // Handle joining room
  socket.on("joinRoom", ({ groupId }) => {
    socket.join(`group_${groupId}`);
    console.log(`User ${socket.user.email} joined group_${groupId}`);
  });

  // Handle leaving room
  socket.on("leaveRoom", ({ groupId }) => {
    socket.leave(`group_${groupId}`);
    console.log(`User ${socket.user.email} left group_${groupId}`);
  });

  // Handle message deletion
  socket.on("deleteMessage", ({ messageId, groupId }) => {
    socket.to(`group_${groupId}`).emit("messageDeleted", { messageId, groupId });
  });

  // Handle incoming group/chat messages
  socket.on("chatMessage", async (data) => {
    try {
      const { to, message, isGroup } = data;
      if (isGroup) {
        let savedMessage;
        if (typeof message === "string") {
          const res = await sendMessage({
            groupId: to,
            text: message,
            senderId: socket.user.id,
          });
          savedMessage = res.data;
        } else {
          savedMessage = message;
        }

        // Resolve user detail to send along with message
        const messageWithUser = await Message.findByPk(savedMessage.id, {
          include: [{ model: User, attributes: ["id", "name"] }],
        });

        // Broadcast to other members in the group room
        socket.to(`group_${to}`).emit("groupMessage", {
          groupId: to,
          message: messageWithUser,
        });
      }
    } catch (err) {
      console.error(
        "Error handling chatMessage event in MessageInterface:",
        err,
      );
    }
  });
};
