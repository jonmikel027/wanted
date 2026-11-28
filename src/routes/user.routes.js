import { Router } from "express";
import { authenticateUser } from "../middlewares/auth.middleware.js";
import { requireAdmin } from "../middlewares/requireAdmin.middleware.js";
import { validateUserId } from "../middlewares/validateUserId.middleware.js";
import { getAllUsers, updateUserStatus } from "../controllers/user.controller.js";

const userRouter = Router();

userRouter.get("/", authenticateUser, requireAdmin, getAllUsers);
userRouter.patch("/:userId/status",
    authenticateUser,
    requireAdmin,
    validateUserId,
    updateUserStatus);

export { userRouter };
