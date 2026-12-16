import { Router } from "express";
import {
  createUser,
  loginUser,
  loggedInUser,
  viewProfile,
} from "../controllers/UserController.js";
import { isAuth } from "../middleware/isAuth.js";
const router = Router();

router.post("/createUser", createUser);
router.post("/login", loginUser);
router.get("/loggedInUser", isAuth, loggedInUser);
router.get("/viewProfile/:userId", isAuth, viewProfile);
export default router;
