import User from "../models/userModel.js";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

// Helper: generate JWT
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

/**
 * Super Admin invites new user (client/manager)
 */
export const inviteUser = async (req, res) => {
  try {
    const { name, email, role } = req.body;

    // Only Super Admin can invite
    if (req.user.role !== "superadmin") {
      return res.status(403).json({ message: "Access denied" });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "User already exists" });
    }

    const user = new User({ name, email, role });
    const token = user.generateInviteToken();
    await user.save();

    // 👉 Here you would send email with the token link
    // Example link: http://yourapp.com/accept-invite/${token}

    res.status(201).json({
      message: "User invited successfully",
      inviteLink: `http://localhost:8000/api/users/accept-invite/${token}`,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Accept Invite & set password
 */
export const acceptInvite = async (req, res) => {
  try {
    const { token } = req.params;
    const { username, password } = req.body;

    const user = await User.findByValidInviteToken(token);
    if (!user) {
      return res.status(400).json({ message: "Invalid or expired invite token" });
    }

    user.username = username;
    user.password = password; // will hash via pre-save hook
    user.status = "active";
    user.inviteToken = null;
    user.inviteExpires = null;
    await user.save();

    res.json({ message: "Invite accepted successfully. You can now login." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Login
 */
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    const token = generateToken(user);

    res.json({ message: "Login successful", token, user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Request Password Reset
 */
export const requestPasswordReset = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    const token = user.generateResetPasswordToken();
    await user.save();

    // 👉 Send this link via email
    // Example: http://yourapp.com/reset-password/${token}

    res.json({
      message: "Password reset link generated",
      resetLink: `http://localhost:8000/api/users/reset-password/${token}`,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Reset Password
 */
export const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    const user = await User.findByValidResetToken(token);
    if (!user) {
      return res.status(400).json({ message: "Invalid or expired token" });
    }

    user.password = password;
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    res.json({ message: "Password reset successful" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
