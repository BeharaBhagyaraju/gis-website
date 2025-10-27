// models/gadget.model.js
import mongoose from "mongoose";

const gadgetSchema = new mongoose.Schema(
  {
    name: { type: String, required: true }, // Gadget name e.g., "Leica DGPS-1200"

    serialNumber: { type: String, required: true, unique: true }, // Unique serial number for each gadget

    // Category info for filtering and reporting
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category" },
    subCategory: { type: String }, // e.g., "dgps", "drones"

    // Quantity tracking
    totalQuantity: { type: Number, required: true, default: 1 }, // total units of this gadget
    availableQuantity: { type: Number, required: true, default: 1 }, // units available for assignment

    // Assignment info
    status: { type: String, enum: ["available", "assigned"], default: "available" },
    assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null }, // manager who last assigned
    dueDate: { type: Date, default: null }, // optional due date for returning gadgets

    // Track multiple assignments per surveyor
    assignedDetails: [
      {
        surveyor: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        quantity: { type: Number, default: 1 },
        assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        assignedAt: { type: Date, default: Date.now },
        dueDate: { type: Date, default: null },
      },
    ],

    // Optional description or extra info
    description: { type: String },
  },
  { timestamps: true }
);

export const Gadget = mongoose.model("Gadget", gadgetSchema);
