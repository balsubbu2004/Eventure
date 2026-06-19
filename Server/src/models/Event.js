import mongoose from "mongoose";

const eventSchema = new mongoose.Schema(
  {
    eventTitle: { type: String, required: true },
    description: { type: String, required: true },
    dateTime: { type: String, required: true }, // ✅ single datetime field
    venue: { type: String },
    category: { type: String },
    branch: { type: String },
    teamSizeMin: { type: Number, default: 1 },
    teamSizeMax: { type: Number, default: 1 },
    coordinatorName: { type: String },
    phoneNo: { type: String },
    entryFee: { type: String },
    banner: { type: String },
    qr: { type: String },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export default mongoose.model("Event", eventSchema);