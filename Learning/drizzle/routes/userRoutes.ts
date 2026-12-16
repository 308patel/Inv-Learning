import express from "express";
import { createUserController, findUserById, findUsers, searchUsers } from "../controller/UserController.ts";
import {followUserController, myFollowing} from "../controller/FollowFollowing.ts";
const router = express.Router();

router.post("/create-user", createUserController);
router.post("/follow-user", followUserController);
router.get("/search-users", searchUsers);
router.get("/my-following", myFollowing);
router.get("/user/all", findUsers);
router.get("/user/:id", findUserById);

export default router;