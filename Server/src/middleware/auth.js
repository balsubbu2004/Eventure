import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const auth = async (req, res, next) => {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: 'No token' });

    const payload = jwt.verify(token, process.env.JWT_SECRET);

    // ✅ If role is admin or coordinator, no DB lookup needed
    if (payload.role === 'admin' || payload.role === 'coordinator') {
      req.user = payload; // contains role, email, branch (if coordinator)
      return next();
    }

    // ✅ Otherwise, student: must exist in DB
    if (payload.id) {
      const user = await User.findById(payload.id);
      if (!user) return res.status(401).json({ message: 'Invalid user' });
      req.user = user;
      return next();
    }

    return res.status(401).json({ message: 'Invalid token payload' });
  } catch (e) {
    return res.status(401).json({ message: 'Unauthorized', error: e.message });
  }
};

export const requireRole = (...roles) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
  if (!roles.includes(req.user.role)) return res.status(403).json({ message: 'Forbidden' });
  next();
};
