import express from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { auth, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Admin creates coordinator with static email
router.post('/create-coordinator', auth, requireRole('admin'), async (req, res) => {
  try {
    const { name, email, password, branch } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already exists' });
    const passwordHash = await bcrypt.hash(password, 10);
    const coor = await User.create({ name, email, passwordHash, role: 'coordinator', branch });
    res.status(201).json({ id: coor._id, email: coor.email, branch: coor.branch });
  } catch (e) {
    res.status(500).json({ message: 'Create coordinator failed', error: e.message });
  }
});

// Get my profile
router.get('/me', auth, async (req, res) => {
  const u = req.user;
  res.json({ id: u._id, email: u.email, role: u.role, branch: u.branch, balance: u.balance });
});

export default router;
