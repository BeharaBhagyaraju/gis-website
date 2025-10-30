// models/project.model.js
import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true, // e.g., “Bridge Survey Project”
    },

    description: {
      type: String,
      trim: true,
    },

    assignedManager: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // The manager who created / owns this project
      required: true,
    },

    assignedSurveyors: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: [], // Surveyors working under this project
      },
    ],

    startDate: {
      type: Date,
      required: true,
    },

    deadline: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: ["not_started", "in_progress", "completed", "on_hold"],
      default: "not_started",
    },
    approvalStatus: {
      type: String,
      enum: ["pending", "approved", "rejected", "on_hold"],
      default: "pending",
    },

    totalGadgets: {
      type: Number,
      default: 0, // total gadgets assigned under this project
    },

    assignedGadgets: [
      {
        gadget: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Gadget",
        },
        quantity: {
          type: Number,
          default: 1,
        },
        assignedTo: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User", // surveyor who got the gadget
        },
      },
    ],

    remarks: {
      type: String,
    },
  },
  { timestamps: true }
);

export const Project = mongoose.model("Project", projectSchema);
