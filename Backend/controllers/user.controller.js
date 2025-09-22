import User from "../models/user.model.js";
import jwt from "jsonwebtoken";
import Invite from "../models/invite.model.js";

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
    const { email, role } = req.body;

    // Only Super Admin can invite
    if (req.user.role !== "superadmin") {
      return res.status(403).json({ message: "Access denied" });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Check if an invite already exists
    const existingInvite = await Invite.findOne({ email, status: "pending" });
    if (existingInvite) {
      return res.status(400).json({ message: "Invite already sent" });
    }

    // Generate token
    const { token, expires } = Invite.generateToken();

    // Create new invite
    const invite = new Invite({
      email,
      role,
      token,
      expires,
      invitedBy: req.user._id,
    });

    await invite.save();

    // 👉 Send email with invite link
  

    res.status(201).json({
      message: "Invite sent successfully",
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
    const { username, name, password } = req.body;

    // Find valid invite
    const invite = await Invite.findOne({
      token,
      expires: { $gt: Date.now() },
      status: "pending",
    });
    if (!invite) {
      return res.status(400).json({ message: "Invalid or expired invite token" });
    }

    // Create user from invite
    const user = new User({
      username,
      name,
      email: invite.email,
      password,
      role: invite.role,
      status: "active",
    });

    await user.save();

    // Mark invite as accepted
    invite.status = "accepted";
    await invite.save();

    res.json({ message: "Account created successfully. You can now login." });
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
   

    const user = await User.findOne({email});
    console.log(user);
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
    console.log(user);

    user.password = password;
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    res.json({ message: "Password reset successful" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const logout = async (req, res) => {
  try {
    return res.status(200).cookie("token", "", { maxAge: 0 }).json({
      message: "Logged out successfully.",
      success: true,
    });
  } catch (error) {
    console.log(error);
  }
};


//create a dashboard for the manager

export const getAllSurveyors = async (req, res) => {
  try {

    const surveyors = await User.find({ role: "surveyor" }).select("-password");

    res.status(200).json({
      success: true,
      message: "Surveyors fetched successfully",
      surveyors,
    });
  } catch (err) {
    console.error("Error fetching surveyors:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Get user by ID
export const getUserById = async (req, res) => {
  try {
    const { id } = req.params; // get user id from route params
    const user = await User.findById(id).select("-password"); // exclude password

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.status(200).json({
      success: true,
      message: "User fetched successfully",
      user,
    });
  } catch (err) {
    console.error("Error fetching user by ID:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
