// models/request.model.js
import mongoose from "mongoose";

const requestSchema = new mongoose.Schema(
  {
    surveyor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // Surveyor who made the request
      required: true,
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project", // Link to the project
      required: true,
    },
    manager: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // Manager who will approve/reject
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
          min: 1,
        },
        note: {
          type: String, // Optional individual gadget-level note
        },
      },
    ],
    status: {
      type: String,
      enum: [
        "pending",
        "approved",
        "partially_approved",
        "rejected",
        "resubmitted",
      ],
      default: "pending",
    },
    managerNote: {
      type: String, // overall note for rejection or partial approval
    },
    resubmitted: {
      type: Boolean,
      default: false, // true when surveyor edits and resubmits rejected request
    },
    approvedAt: {
      type: Date,
    },
    rejectedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

export const Request = mongoose.model("Request", requestSchema);
