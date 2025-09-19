import mongoose from "mongoose";

const requestSchema = new mongoose.Schema(
  {
    surveyor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // surveyor
      required: true,
    },
    items: [
      {
        gadget: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Gadget",
          required: true,
        },
        quantity: {
          type: Number,
          default: 1,
        },
      },
    ],
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    managerNote: {
      type: String, // optional note from manager when rejecting
    },
  },
  { timestamps: true }
);

export const Request = mongoose.model("Request", requestSchema);
