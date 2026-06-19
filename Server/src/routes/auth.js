import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import transporter from '../config/nodeMailer.js';

const router = express.Router();

// ======================= REGISTER =======================
router.post('/register', async (req, res) => {
  try {
    const { name, email, usn, branch, sem, phone, password } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Email already in use' });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      passwordHash,
      branch,
      usn,
      sem,
      phone,
      role: 'student'
    });

    // Send Welcome Email
    const mailOptions = {
      from: process.env.SENDER_EMAIL,
      to: email,
      subject: 'Welcome to Eventure!',
      text: `Hello ${name},\n\nYou have successfully registered as a student for Eventure.\n\nHappy participating! 🎉\n\n- Eventure Team`
    };

    await transporter.sendMail(mailOptions);

    res.status(201).json({
      message: "User registered successfully ✅",
      id: user._id,
      name: user.name,
      email: user.email,
      branch: user.branch,
      role: user.role,
      usn: user.usn,
      sem: user.sem,
      phone: user.phone
    });
  } catch (e) {
    console.error('Register failed:', e.message);
    res.status(500).json({ message: 'Register failed', error: e.message });
  }
});

// ======================= LOGIN =======================
router.post('/login', async (req, res) => {
  try {
    const { email, password, role } = req.body;

    // ---------- ADMIN ----------
    if (role === "admin") {
      if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
        const token = jwt.sign({ role: "admin", email }, process.env.JWT_SECRET, { expiresIn: "7d" });
        return res.json({ token, user: { email, role: "admin" } });
      }
      return res.status(400).json({ message: "Invalid admin credentials" });
    }

    // ---------- COORDINATOR ----------
    if (role === "coordinator") {
      const coordinators = process.env.COORDINATORS.split(",");
      for (const coor of coordinators) {
        const [coorEmail, branch, coorPass] = coor.split("|");
        if (email === coorEmail && password === coorPass) {
          const token = jwt.sign({ role: "coordinator", email, branch }, process.env.JWT_SECRET, { expiresIn: "7d" });
          return res.json({ token, user: { email, role: "coordinator", branch } });
        }
      }
      return res.status(400).json({ message: "Invalid coordinator credentials" });
    }

    // ---------- STUDENT ----------
    if (role === "student") {
      const user = await User.findOne({ email });
      if (!user) return res.status(400).json({ message: "Invalid credentials" });

      const ok = await bcrypt.compare(password, user.passwordHash);
      if (!ok) return res.status(400).json({ message: "Invalid credentials" });

      const token = jwt.sign({ id: user._id, role: "student" }, process.env.JWT_SECRET, { expiresIn: "7d" });
      return res.json({
        token,
        user: {
          id: user._id,
          email: user.email,
          role: "student",
          branch: user.branch
        }
      });
    }

    return res.status(400).json({ message: "Invalid role selected" });

  } catch (e) {
    console.error('Login failed:', e.message);
    res.status(500).json({ message: "Login failed", error: e.message });
  }
});

// ======================= SEND OTP =======================
router.post('/send-otp', async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Save OTP with expiry (5 min)
    user.resetOtp = otp;
    user.resetOtpExpiry = Date.now() + 5 * 60 * 1000;
    await user.save();

    // Send Email
    const mailOptions = {
      from: process.env.SENDER_EMAIL,
      to: email,
      subject: "Password Reset OTP - Eventure",
      text: `Hello ${user.name},\n\nYour OTP for password reset is: ${otp}\n\nThis OTP is valid for 5 minutes.\n\n- Eventure Team`
    };

    await transporter.sendMail(mailOptions);

    res.json({ message: "OTP sent successfully ✅" });
  } catch (e) {
    console.error("OTP send failed:", e.message);
    res.status(500).json({ message: "OTP send failed", error: e.message });
  }
});

// ======================= RESET PASSWORD =======================
router.post('/reset-password', async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });

    if (!user.resetOtp || user.resetOtp !== otp || Date.now() > user.resetOtpExpiry) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    user.resetOtp = undefined;
    user.resetOtpExpiry = undefined;
    await user.save();

    res.json({ message: "Password reset successfully ✅" });
  } catch (e) {
    console.error("Reset password failed:", e.message);
    res.status(500).json({ message: "Reset password failed", error: e.message });
  }
});

export default router;
