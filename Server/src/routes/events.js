import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import fsPromises from "fs/promises";
import Event from "../models/Event.js";
import { auth, requireRole } from "../middleware/auth.js";
import cloudinary from "../config/cloudinary.js";

const router = express.Router();

// ---------------- Multer setup for temporary uploads ----------------
const upload = multer({ dest: "temp_uploads/" }); // temporary folder

// ---------------- CREATE EVENT ----------------
router.post(
  "/",
  auth,
  requireRole("admin", "coordinator"),
  upload.fields([
    { name: "banner", maxCount: 1 },
    { name: "qr", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const {
        eventTitle,
        description,
        dateTime,
        venue,
        category,
        teamSizeMin,
        teamSizeMax,
        coordinatorName,
        phoneNo,
        entryFee,
        branch,
      } = req.body;

      const createdBy =
        req.user.role === "coordinator"
          ? req.user._id
          : req.body.coordinatorId || req.user._id;

      // ---------------- Upload files to Cloudinary ----------------
      let bannerUrl = null;
      let qrUrl = null;

      if (req.files?.banner) {
        const result = await cloudinary.uploader.upload(req.files.banner[0].path, {
          folder: "event_banners",
        });
        bannerUrl = result.secure_url;
      }

      if (req.files?.qr) {
        const result = await cloudinary.uploader.upload(req.files.qr[0].path, {
          folder: "event_qr",
        });
        qrUrl = result.secure_url;
      }

      // ---------------- Remove temp files ----------------
      if (req.files?.banner) fs.unlinkSync(req.files.banner[0].path);
      if (req.files?.qr) fs.unlinkSync(req.files.qr[0].path);

      const evt = await Event.create({
        eventTitle,
        description,
        dateTime,
        venue,
        category,
        teamSizeMin,
        teamSizeMax,
        coordinatorName,
        phoneNo,
        entryFee,
        branch,
        banner: bannerUrl,
        qr: qrUrl,
        createdBy,
      });

      res.status(201).json(evt);
    } catch (e) {
      console.error("❌ Error creating event:", e);
      res.status(500).json({ message: "Event creation failed", error: e.message });
    }
  }
);

// ---------------- FETCH ALL EVENTS ----------------
router.get("/", async (_req, res) => {
  try {
    const events = await Event.find();
    res.json(events);
  } catch (e) {
    console.error("❌ Error fetching events:", e);
    res.status(500).json({ message: "Failed to fetch events", error: e.message });
  }
});

// ---------------- FETCH SINGLE EVENT ----------------
router.get("/:id", async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json(event);
  } catch (e) {
    console.error("❌ Error fetching event:", e);
    res.status(500).json({ message: "Failed to fetch event", error: e.message });
  }
});

// ---------------- UPDATE EVENT ----------------
router.put(
  "/:id",
  auth,
  requireRole("admin", "coordinator"),
  upload.fields([
    { name: "banner", maxCount: 1 },
    { name: "qr", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const eventId = req.params.id;
      const event = await Event.findById(eventId);
      if (!event) return res.status(404).json({ message: "Event not found" });

      // ---------------- Upload new files if provided ----------------
      let bannerUrl = event.banner;
      let qrUrl = event.qr;

      if (req.files?.banner) {
        const result = await cloudinary.uploader.upload(req.files.banner[0].path, {
          folder: "event_banners",
        });
        bannerUrl = result.secure_url;
        fs.unlinkSync(req.files.banner[0].path);
      }

      if (req.files?.qr) {
        const result = await cloudinary.uploader.upload(req.files.qr[0].path, {
          folder: "event_qr",
        });
        qrUrl = result.secure_url;
        fs.unlinkSync(req.files.qr[0].path);
      }

      const updatedData = { ...req.body, banner: bannerUrl, qr: qrUrl };
      const updatedEvent = await Event.findByIdAndUpdate(eventId, updatedData, { new: true });

      res.json(updatedEvent);
    } catch (e) {
      console.error("❌ Error updating event:", e);
      res.status(500).json({ message: "Failed to update event", error: e.message });
    }
  }
);

// ---------------- DELETE EVENT ----------------
router.delete("/:id", auth, requireRole("admin", "coordinator"), async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });

    // Optionally: delete from Cloudinary if you stored public_id (advanced)
    // For now, Cloudinary files remain unless you implement deletion using public_id

    await Event.findByIdAndDelete(req.params.id);
    res.json({ message: "Event deleted successfully" });
  } catch (e) {
    console.error("❌ Error deleting event:", e);
    res.status(500).json({ message: "Failed to delete event", error: e.message });
  }
});

export default router;
