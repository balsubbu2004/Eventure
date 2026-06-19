import mongoose from "mongoose";

const participantSchema = new mongoose.Schema({
  name: { type: String, required: true },
  usn: { type: String, required: true },
  branch: String,
  sem: String,
  phone: String,
  teamNo: String,
  event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
});

export default mongoose.model("Participant", participantSchema);
