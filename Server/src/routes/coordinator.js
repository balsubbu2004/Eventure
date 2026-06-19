import express from "express";
import Coordinator from "../models/Coordinators.js";

const router = express.Router();

// Parse .env coordinators into branchwise array
const parseCoordinatorsFromEnv = () => {
  const raw = process.env.COORDINATORS || "";
  const entries = raw.split(",").filter(Boolean);
  const branchMap = {};

  entries.forEach(entry => {
    const [email, branch, password] = entry.split("|").map(x => x.trim());
    if (!branch || !email || !password) return;
    const key = branch.toUpperCase();
    if (!branchMap[key]) branchMap[key] = [];
    branchMap[key].push({ email, password });
  });

  return branchMap;
};

// ✅ GET: Fetch all coordinators
router.get("/", async (req, res) => {
  try {
    const dbCoordinators = await Coordinator.find();
    const branchCredentials = parseCoordinatorsFromEnv();

    const mapped = dbCoordinators.map(coord => {
      const branchNormalized = (coord.branch || "").trim().toUpperCase();
      const creds = branchCredentials[branchNormalized] || [];

      return {
        _id: coord._id,
        name: coord.name,
        branch: coord.branch,
        phno: coord.phno,
        emails: creds.length ? creds.map(c => c.email) : ["N/A"],
        passwords: creds.length ? creds.map(c => c.password) : ["N/A"]
      };
    });

    res.json(mapped);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch coordinators" });
  }
});

// POST: Add a new coordinator
router.post("/add", async (req, res) => {
  try {
    const { name, branch, phno } = req.body;
    if (!name || !branch || !phno) {
      return res.status(400).json({ message: "Please provide name, branch, and phone number" });
    }

    const newCoordinator = new Coordinator({
      name: name.trim(),
      branch: branch.trim(),
      phno: phno.trim()
    });

    const savedCoordinator = await newCoordinator.save();

    res.status(201).json({
      message: "Coordinator added successfully",
      coordinator: savedCoordinator
    });
  } catch (err) {
    console.error("❌ Failed to add coordinator:", err);
    res.status(500).json({ message: "Failed to add coordinator" });
  }
});

//  DELETE: Remove a coordinator by ID
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Coordinator.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ message: "Coordinator not found" });
    }

    res.json({ message: "Coordinator deleted successfully" });
  } catch (err) {
    console.error("❌ Failed to delete coordinator:", err);
    res.status(500).json({ message: "Failed to delete coordinator" });
  }
});

export default router;
