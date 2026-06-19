import mongoose from "mongoose";

const branchSchema = new mongoose.Schema(
  {
    branchName: {
      type: String,
      required: [true, "Branch name is required"],
      trim: true,
      unique: true
    },
    banner: {
      type: String, // store image URL (from local folder or cloud like Cloudinary)
      required: [true, "Banner image is required"]
    },
  },
  { timestamps: true }
);

export default mongoose.model("Branch", branchSchema);
