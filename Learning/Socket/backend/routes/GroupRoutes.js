import express from "express";
import {
  createGroup,
  listMyGroups,
  showGroupDetails,
  joinGroup,
  leaveGroup,
  removeMember,
  deleteGroup,
} from "../controllers/GroupController.js";
import { isAuth } from "../middleware/isAuth.js";

const router = express.Router();

router.post("/create", isAuth, createGroup);
router.get("/my-groups", isAuth, listMyGroups);
router.get("/details/:groupId", isAuth, showGroupDetails);
router.post("/join/:groupId", isAuth, joinGroup);
router.delete("/leave/:groupId", isAuth, leaveGroup);
router.delete("/remove/:groupId/:memberId", isAuth, removeMember);
router.delete("/delete/:groupId", isAuth, deleteGroup);
export default router;
