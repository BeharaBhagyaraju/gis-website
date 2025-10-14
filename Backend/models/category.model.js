import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    // name: {
    //   type: String,
    //   enum: ["groundsurvey", "drone", "mli", "tli", "ali", "others"],
    //   required: true,
    // }, // e.g., "Ground Survey"
    // subCategories: [
    //   {
    //     name: {
    //       type: String,
    //       enum: [
    //         "dgps",
    //         "totalstation",
    //         "drones",
    //         "payloads",
    //         "riigefl",
    //         "emesent",
    //         "far",
    //         "lar",
    //         "rugdis",
    //         "igi",
    //         "tripods",
    //         "stands",
    //         "batteries",
    //         "chargers",
    //         "cables",
    //         "components",
    //       ],
    //       required: true,
    //     }, // e.g., "DGPS"
    //     gadgets: [
    //       {
    //         type: mongoose.Schema.Types.ObjectId,
    //         ref: "Gadget",
    //       },
    //     ],
    //   },
    // ],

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
