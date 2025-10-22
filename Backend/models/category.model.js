import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
   

    name: { type: String, required: true },
    subCategories: [
      {
        name: { type: String, required: true },
        gadgets: [{ type: mongoose.Schema.Types.ObjectId, ref: "Gadget" }],
      },
    ],
  },
  { timestamps: true });

export const Category = mongoose.model("Category", categorySchema);
