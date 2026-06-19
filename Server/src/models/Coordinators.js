// models/Coordinator.js
import mongoose from "mongoose";

const coordinatorSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  branch: {
    type: String,
    required: true,
    trim: true,
  },
  phno: {
    type: String,
    required: true,
    trim: true,
  },
}, { timestamps: true });

const Coordinator = mongoose.model("Coordinator", coordinatorSchema);

export default Coordinator;