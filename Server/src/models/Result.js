import mongoose from 'mongoose';

const resultSchema = new mongoose.Schema({
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  winner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  position: { type: String, enum: ['winner','runnerup','second-runnerup'], default: 'winner' },
  certificateUrl: { type: String } // generated link
}, { timestamps: true });

resultSchema.index({ event: 1, winner: 1 }, { unique: true });

export default mongoose.model('Result', resultSchema);
