// routes/registration.js
import express from "express";
import path from "path";
import fs from "fs";
import multer from "multer";
import dotenv from "dotenv";
import nodemailer from "nodemailer";
import Registration from "../models/Registration.js";
import Event from "../models/Event.js";
import User from "../models/User.js";
import { auth, requireRole } from "../middleware/auth.js";

dotenv.config();
const router = express.Router();

// ---------------------------
// Ensure uploads folder exists
// ---------------------------
const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

// ---------------------------
// Multer storage configuration
// ---------------------------
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const basename = path.basename(file.originalname, ext).replace(/\s+/g, "-");
    cb(null, `${Date.now()}-${basename}${ext}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) return cb(new Error("Only image files are allowed!"), false);
    cb(null, true);
  },
});

// ---------------------------
// Nodemailer transporter
// ---------------------------
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.SENDER_EMAIL,
    pass: process.env.SENDER_PASSWORD,
  },
});

// ---------------------------
// POST /api/registrations/:eventId
// ---------------------------
router.post(
  "/:eventId",
  auth,
  requireRole("student"),
  (req, res, next) => {
    upload.single("paymentScreenshot")(req, res, function (err) {
      if (err) return res.status(400).json({ message: err.message });
      next();
    });
  },
  async (req, res) => {
    try {
      const { eventId } = req.params;
      const evt = await Event.findById(eventId);
      if (!evt) {
        if (req.file) fs.unlinkSync(req.file.path);
        return res.status(404).json({ message: "Event not found" });
      }

      if (!req.user || !req.user._id) {
        if (req.file) fs.unlinkSync(req.file.path);
        return res.status(401).json({ message: "Unauthorized" });
      }

      const already = await Registration.findOne({ event: evt._id, student: req.user._id });
      if (already) {
        if (req.file) fs.unlinkSync(req.file.path);
        return res.status(400).json({ message: "Already registered for this event" });
      }

      const { usn, name, branch, sem, phone } = req.body;
      if (!usn || !name || !branch || !sem || !phone || !req.file) {
        if (req.file) fs.unlinkSync(req.file.path);
        return res.status(400).json({ message: "All fields and payment screenshot are required" });
      }

      // ✅ Parse team members from JSON string
      let teamMembers = [];
      if (req.body.teamMembers) {
        try {
          teamMembers = JSON.parse(req.body.teamMembers);
        } catch (err) {
          console.error("Failed to parse teamMembers JSON:", err);
          return res.status(400).json({ message: "Invalid team members format" });
        }
      }

      const reg = await Registration.create({
        event: evt._id,
        student: req.user._id,
        usn,
        name,
        branch,
        sem,
        phone,
        paymentScreenshot: req.file.filename,
        paid: false,
        teamMembers, // store team members
      });

      let recipientEmail = req.user?.email;
      if (!recipientEmail) {
        const studentData = await User.findById(req.user._id).select("email");
        recipientEmail = studentData?.email;
      }

      // --------------------------- Email
      const mailOptions = {
  from: process.env.SENDER_EMAIL,
  to: recipientEmail,
  subject: `Registration Successful for ${evt.eventTitle}`,
  html: `
    <h2>🎉 Registration Confirmed!</h2>
    <p>Dear <b>${name}</b>,</p>
    <p>You have successfully registered for the event <b>${evt.eventTitle}</b>.</p>
    ${
      teamMembers.length > 0
        ? `<p><b>Team Members:</b></p><ul>${teamMembers
            .map(m => `<li>${m.name} (${m.usn})</li>`)
            .join("")}</ul>`
        : ""
    }
    <p><b>Event Details:</b></p>
    <ul>
      <li>Date & Time: ${
        evt.dateTime ? new Date(evt.dateTime).toLocaleString() : "To be announced"
      }</li>
      <li>Location: ${evt.venue || "To be announced"}</li>
    </ul>
    <p>Thank you for registering!</p>
    <hr />
    <p style="font-size: 12px; color: gray;">This is an automated message. Please do not reply.</p>
  `,
};

try {
  await transporter.sendMail(mailOptions);
} catch (mailErr) {
  console.error("Error sending registration email:", mailErr);
}

res.status(201).json({ message: "Registration successful", registration: reg });

    } catch (err) {
      console.error("Registration error:", err);
      if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      if (err.code === 11000) return res.status(400).json({ message: "Already registered" });
      res.status(500).json({ message: "Registration failed", error: err.message });
    }
  }
);

router.get("/mine", auth, requireRole("student"), async (req, res) => {
  try {
    const myRegs = await Registration.find({ student: req.user._id }).populate("event");
    res.json(myRegs);
  } catch (err) {
    console.error("Fetch registrations error:", err);
    res.status(500).json({ message: "Failed to fetch registrations" });
  }
});

export default router;
