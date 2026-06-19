import express from 'express';
import Registration from '../models/Registration.js';
import Event from '../models/Event.js';
import User from '../models/User.js';
import Payment from '../models/Payment.js';
import { auth, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Mock payment endpoint: marks registration as paid and deposits to coordinator
router.post('/pay/:registrationId', auth, requireRole('student'), async (req, res) => {
  try {
    const { registrationId } = req.params;
    const reg = await Registration.findById(registrationId).populate('event');
    if (!reg) return res.status(404).json({ message: 'Registration not found' });
    if (String(reg.student) != String(req.user._id)) return res.status(403).json({ message: 'Forbidden' });
    if (reg.paid) return res.status(400).json({ message: 'Already paid' });

    const evt = await Event.findById(reg.event._id).populate('coordinator');
    const coordinator = await User.findById(evt.coordinator._id);

    // mark as paid
    reg.paid = true;
    await reg.save();

    const amount = evt.fee || 0;
    if (amount > 0) {
      await Payment.create({
        event: evt._id,
        student: req.user._id,
        coordinator: coordinator._id,
        amount,
        status: 'success'
      });
      coordinator.balance += amount;
      await coordinator.save();
    }

    res.json({ message: 'Payment processed and deposited to coordinator', amount, coordinatorBalance: coordinator.balance });
  } catch (e) {
    res.status(500).json({ message: 'Payment failed', error: e.message });
  }
});

export default router;
