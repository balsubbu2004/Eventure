import mongoose from "mongoose";

const registrationSchema = new mongoose.Schema(
  {
    event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    usn: { type: String, required: true },
    name: { type: String, required: true },
    branch: { type: String, required: true },
    sem: { type: Number, required: true },
    phone: { type: String, required: true },
    paymentScreenshot: { type: String, required: true },
    paid: { type: Boolean, default: false },

    // ✅ New field for team members
    teamMembers: [
      {
        name: { type: String, required: true },
        usn: { type: String, required: true },
        branch: { type: String },
        sem: { type: Number },
        phone: { type: String },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model("Registration", registrationSchema);
