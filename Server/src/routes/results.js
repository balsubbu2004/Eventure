import express from 'express';
import Result from '../models/Result.js';
import Event from '../models/Event.js';
import { auth, requireRole } from '../middleware/auth.js';
import { v4 as uuid } from 'uuid';

const router = express.Router();

// Coordinator adds result (winner) and generates e-certificate URL (mock)
router.post('/', auth, requireRole('coordinator','admin'), async (req, res) => {
  try {
    const { eventId, winnerUserId, position } = req.body;
    const evt = await Event.findById(eventId);
    if (!evt) return res.status(404).json({ message: 'Event not found' });
    // coordinator can only add results for their events
    if (req.user.role === 'coordinator' && String(evt.coordinator) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Not your event' });
    }
    const certificateUrl = `https://example.com/certificates/${uuid()}`; // placeholder
    const result = await Result.create({ event: eventId, winner: winnerUserId, position: position || 'winner', certificateUrl });
    res.status(201).json(result);
  } catch (e) {
    if (e.code === 11000) return res.status(400).json({ message: 'Result already exists for this winner' });
    res.status(500).json({ message: 'Add result failed', error: e.message });
  }
});

// Get results for an event
router.get('/event/:eventId', async (req, res) => {
  const results = await Result.find({ event: req.params.eventId }).populate('winner','name email');
  res.json(results);
});

export default router;
