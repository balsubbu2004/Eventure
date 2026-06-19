import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  passwordHash: String,
  usn: String,
  branch: String,
  sem: String,
  phone: String,
  role: { type: String, default: "student" },

  // For password reset
  resetOtp: String,
  resetOtpExpiry: Date
}, { timestamps: true });

export default mongoose.model("User", userSchema);
