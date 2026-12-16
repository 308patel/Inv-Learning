import express from "express";
import {
  sendMessage,
  retrieveMessages,
  deleteMessages,
} from "../controllers/MessageController.js";
import { isAuth } from "../middleware/isAuth.js";

const router = express.Router();

router.post("/send", isAuth, sendMessage);
router.get("/:groupId", isAuth, retrieveMessages);
router.delete("/delete/:messageId", isAuth, deleteMessages);

export default router;
