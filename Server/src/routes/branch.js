import express from "express";
import mongoose from "mongoose";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import Branch from "../models/Branch.js";

const router = express.Router();

// ------------------ Multer + Cloudinary Storage ------------------
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: "branches", // folder in Cloudinary
    allowed_formats: ["jpg", "jpeg", "png"],
    transformation: [{ width: 1536, height: 1024, crop: "limit" }], // optional resizing/limit
  },
});

const upload = multer({ storage });

// ------------------ Add Branch ------------------
router.post("/", upload.single("banner"), async (req, res) => {
  try {
    const { branchName } = req.body;
    const banner = req.file ? req.file.path : null; // Cloudinary URL

    if (!branchName || !banner) {
      return res.status(400).json({ message: "Branch name and banner are required" });
    }

    const branch = await Branch.create({ branchName, banner });
    res.status(201).json(branch);
  } catch (error) {
    console.error("Error adding branch:", error);
    res.status(500).json({ message: error.message });
  }
});

// ------------------ Fetch Branches ------------------
router.get("/", async (req, res) => {
  try {
    const branches = await Branch.find();
    res.json(branches);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch branches" });
  }
});

// ------------------ Delete Branch ------------------
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid branch ID" });
    }

    const branch = await Branch.findById(id);
    if (!branch) {
      return res.status(404).json({ message: "Branch not found" });
    }

    // Delete image from Cloudinary
    if (branch.banner) {
      const parts = branch.banner.split("/");
      const filename = parts[parts.length - 1].split(".")[0]; // get public ID
      await cloudinary.uploader.destroy(`branches/${filename}`);
    }

    await branch.deleteOne();
    res.status(200).json({ message: "Branch deleted successfully" });
  } catch (err) {
    console.error("Failed to delete branch:", err);
    res.status(500).json({ message: "Failed to delete branch" });
  }
});

export default router;
