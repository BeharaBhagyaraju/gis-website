import express from "express";
import {
  inviteUser,
  acceptInvite,
  loginUser,
  requestPasswordReset,
  resetPassword,
  logout,
  getAllSurveyors,
  getUserById
} from "../controllers/user.controller.js";
import { protect, isSuperAdmin, isManager } from "../middleware/auth.js";

const router = express.Router();

/**
 * Super Admin invites a user (manager or client)
 * Creates an Invite document and sends invite token
 */
router.post("/invite", protect, isSuperAdmin, inviteUser);

/**
 * Accept invite using token
 * Creates a new User using Invite info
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


router.get("/logout", protect, logout);

// Get all surveyors (for manager)

router.get("/surveyors", protect, isManager, getAllSurveyors);

router.get("/surveyors/profile/:id", protect , getUserById);

export default router;
