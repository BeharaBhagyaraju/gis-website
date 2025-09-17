import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    role: {
      type: String,
      enum: ["surveyor", "manager", "superadmin"],
      default: "surveyor",
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },

    // inviteToken: {
    //   type: String,
    //   default: null,
    // },
    // inviteExpires: {
    //   type: Date,
    //   default: null,
    // },

    resetPasswordToken: {
      type: String,
      default: null,
    },
    resetPasswordExpires: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

/**
 * Hash password before save if modified
 */
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    return next();
  } catch (err) {
    return next(err);
  }
});

/**
 * Compare plain password with hashed
 */
userSchema.methods.comparePassword = function (candidatePassword) {
  if (!this.password) return Promise.resolve(false);
  return bcrypt.compare(candidatePassword, this.password);
};

/**
 * Generate reset password token
 */
userSchema.methods.generateResetPasswordToken = function (expiresMs = 3600 * 1000) {
  const token = crypto.randomBytes(32).toString("hex");
  this.resetPasswordToken = token;
  this.resetPasswordExpires = Date.now() + expiresMs;
  return token;
};

/**
 * Generate invite token
 */
// userSchema.methods.generateInviteToken = function (expiresMs = 48 * 3600 * 1000) {
//   const token = crypto.randomBytes(32).toString("hex");
//   this.inviteToken = token;
//   this.inviteExpires = Date.now() + expiresMs;
//   this.status = "invited";
//   return token;
// };

/**
 * Static: Find invited user by valid token
 */
// userSchema.statics.findByValidInviteToken = function (token) {
//   return this.findOne({
//     inviteToken: token,
//     inviteExpires: { $gt: Date.now() },
//     status: "invited",
//   });
// };

/**
 * Static: Find user by valid reset token
 */
userSchema.statics.findByValidResetToken = function (token) {
  return this.findOne({
    resetPasswordToken: token,
    resetPasswordExpires: { $gt: Date.now() },
  });
};

// Indexes for faster lookups
userSchema.index({ email: 1 });
userSchema.index({ username: 1 });

export default mongoose.model("User", userSchema);
