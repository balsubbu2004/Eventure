import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  coordinator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  status: { type: String, enum: ['success','failed'], default: 'success' }
}, { timestamps: true });

export default mongoose.model('Payment', paymentSchema);
