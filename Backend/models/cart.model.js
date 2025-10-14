
import mongoose from "mongoose";

const cartSchema = new mongoose.Schema({
  surveyor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true, // one cart per surveyor
  },
  project: {
     type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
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
});

export const Cart = mongoose.model("Cart", cartSchema);
