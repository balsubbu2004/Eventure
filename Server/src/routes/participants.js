// routes/participants.js
import express from "express";
import mongoose from "mongoose";
import Registration from "../models/Registration.js";
import { auth, requireRole } from "../middleware/auth.js";

const router = express.Router();

// ---------------- Fetch participants for an event ----------------
router.get("/event/:eventId", auth, requireRole("admin", "coordinator"), async (req, res) => {
  try {
    const { eventId } = req.params;

    // Validate eventId
    if (!mongoose.Types.ObjectId.isValid(eventId)) {
      return res.status(400).json({ message: "Invalid event ID" });
    }

    // Fetch registrations for this event
    const participants = await Registration.find({ event: eventId })
      .populate("event") // optional: get event info
      .populate("student", "email"); // optional: get student email

    res.status(200).json(participants);
  } catch (error) {
    console.error("❌ Error fetching participants:", error);
    res.status(500).json({ message: "Error fetching participants" });
  }
});

// ---------------- Delete a participant ----------------
router.delete("/:id", auth, requireRole("admin", "coordinator"), async (req, res) => {
  try {
    const participant = await Registration.findByIdAndDelete(req.params.id);
    if (!participant) {
      return res.status(404).json({ message: "Participant not found" });
    }
    res.status(200).json({ message: "Participant deleted successfully" });
  } catch (error) {
    console.error("❌ Error deleting participant:", error);
    res.status(500).json({ message: "Error deleting participant" });
  }
});
// ---------------- Update a participant ----------------
router.put("/:id", auth, requireRole("admin", "coordinator"), async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid participant ID" });
    }

    // Update participant
    const updatedParticipant = await Registration.findByIdAndUpdate(
      id,
      req.body,
      { new: true } // return the updated document
    );

    if (!updatedParticipant) {
      return res.status(404).json({ message: "Participant not found" });
    }

    res.status(200).json(updatedParticipant);
  } catch (error) {
    console.error("❌ Error updating participant:", error);
    res.status(500).json({ message: "Error updating participant" });
  }
});


export default router;
