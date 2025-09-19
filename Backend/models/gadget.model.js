// models/gadget.model.js
import mongoose from "mongoose";

const gadgetSchema = new mongoose.Schema({
  name: { type: String, required: true }, // e.g., "Leica DGPS-1200"
  status: {
    type: String,
    enum: ["available", "assigned"],
    default: "available",
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User", // Assigned surveyor
    default: null,
  },
},{timestamps: true});

export const Gadget = mongoose.model("Gadget", gadgetSchema);
