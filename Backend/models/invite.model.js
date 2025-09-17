import mongoose from "mongoose";
import crypto from "crypto";

const inviteSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    role: {
      type: String,
      enum: ["surveyor", "manager"], // superadmin should not be invited this way
      required: true,
    },
    token: {
      type: String,
      required: true,
    },
    expires: {
      type: Date,
      required: true,
    },
    invitedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // reference to SuperAdmin who invited
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "expired"],
      default: "pending",
    },
  },
  { timestamps: true }
);

// Static method to generate a token and expiry
inviteSchema.statics.generateToken = function (expiresMs = 48 * 3600 * 1000) {
  const token = crypto.randomBytes(32).toString("hex");
  const expires = Date.now() + expiresMs;
  return { token, expires };
};

export default mongoose.model("Invite", inviteSchema);
