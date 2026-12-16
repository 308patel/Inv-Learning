import express from "express";
import cors from "cors";
import "dotenv/config";
import { connectDB, syncModels } from "./config/dbConfig.js";
import "./models/index.js";
import userRoutes from "./routes/UserRoutes.js";
import groupRoutes from "./routes/GroupRoutes.js";
import messageRoutes from "./routes/MessageRoutes.js";
import { createServer } from "http";
import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { User, UserGroup, Message } from "./models/index.js";
import * as MessageInterface from "./Interface/MessageInterface.js";

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/users", userRoutes);
app.use("/groups", groupRoutes);
app.use("/messages", messageRoutes);

// Socket.io JWT Authentication Middleware
io.use((socket, next) => {
  const token = socket.handshake.query.token;
  if (!token) {
    return next(new Error("Authentication error: Token missing"));
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.user = decoded;
    next();
  } catch (err) {
    return next(new Error("Authentication error: Invalid token"));
  }
});

// Socket.io Connection Handler
io.on("connection", async (socket) => {
  console.log(`User connected: ${socket.user.email} (Socket ID: ${socket.id})`);

  // Automatically join all groups the user is a member of
  try {
    const userGroups = await UserGroup.findAll({ where: { userId: socket.user.id } });
    userGroups.forEach((ug) => {
      socket.join(`group_${ug.groupId}`);
      console.log(`User ${socket.user.email} auto-joined group_${ug.groupId}`);
    });
  } catch (err) {
    console.error("Error joining initial group rooms:", err);
  }

  // Register Message Socket Events
  MessageInterface.registerSocketEvents(socket, io);

  socket.on("disconnect", () => {
    console.log(`User disconnected: ${socket.user.email}`);
  });
});

await connectDB();
await syncModels();

// Listen on HTTP server wrapping Express app
server.listen(process.env.PORT, () => {
  console.log(`Server is running on port ${process.env.PORT}`);
});

export default app;
