const express = require("express");
const Venue = require("../models/Venue");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

// READ all venues
router.get("/", async (_req, res) => {
  const venues = await Venue.find().sort({ baseRate: -1 });
  res.json(venues);
});

// CREATE venue (Manager only)
router.post("/", requireAuth, requireRole("manager"), async (req, res) => {
  try {
    const venue = await Venue.create(req.body);
    req.app.get("io")?.emit("venues:changed", venue);
    res.status(201).json(venue);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// UPDATE venue rate/details (Manager only)
router.put("/:slug", requireAuth, requireRole("manager"), async (req, res) => {
  try {
    const updated = await Venue.findOneAndUpdate({ slug: req.params.slug }, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) return res.status(404).json({ error: "Venue not found" });
    req.app.get("io")?.emit("venues:changed", updated);
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE venue (Manager only)
router.delete("/:slug", requireAuth, requireRole("manager"), async (req, res) => {
  const deleted = await Venue.findOneAndDelete({ slug: req.params.slug });
  if (!deleted) return res.status(404).json({ error: "Venue not found" });
  req.app.get("io")?.emit("venues:changed", { deletedSlug: req.params.slug });
  res.json({ deleted: true, slug: req.params.slug });
});

module.exports = router;
