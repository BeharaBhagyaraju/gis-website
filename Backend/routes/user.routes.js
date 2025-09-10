import express from "express";
import {
  inviteUser,
  acceptInvite,
  loginUser,
  requestPasswordReset,
  resetPassword,
} from "../controllers/user.controller.js";
import { protect, isSuperAdmin } from "../middleware/auth.js";

const router = express.Router();

/**
 * Super Admin invites a user (manager or client)
 */
router.post("/invite", protect, isSuperAdmin, inviteUser);

/**
 * Accept invite using token
 */
router.post("/accept-invite/:token", acceptInvite);

/**
 * Login
 */
router.post("/login", loginUser);

/**
 * Request reset password (sends reset link to email)
 */
router.post("/forgot-password", requestPasswordReset);

/**
 * Reset password using token
 */
router.post("/reset-password/:token", resetPassword);

export default router;
