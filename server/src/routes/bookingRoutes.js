const express = require("express");
const Booking = require("../models/Booking");
const { requireAuth, optionalAuth } = require("../middleware/auth");

const router = express.Router();

// READ availability summary for a date + shift
router.get("/availability", async (req, res) => {
  const { date, shift = "evening" } = req.query;
  if (!date) return res.status(400).json({ error: "date query param required (YYYY-MM-DD)" });

  const dayBookings = await Booking.find({
    eventDate: date,
    status: { $in: ["hold", "confirmed"] },
  }).select("venueId shift status");

  const relevant = dayBookings.filter(
    (b) => shift === "fullday" || b.shift === "fullday" || b.shift === shift
  );
  res.json({ date, shift, conflicts: relevant });
});

// READ bookings (Managers see all; Clients see their own; unauthenticated returns public slot blocks only)
router.get("/", optionalAuth, async (req, res) => {
  if (!req.user) {
    const publicSlots = await Booking.find({ status: { $in: ["hold", "confirmed"] } }).select(
      "venueId eventDate shift status"
    );
    return res.json(publicSlots);
  }
  const filter = req.user.role === "manager" ? {} : { userId: req.user.sub };
  const list = await Booking.find(filter).sort({ createdAt: -1 });
  return res.json(list);
});

// CREATE booking / hold / visit
router.post("/", optionalAuth, async (req, res) => {
  try {
    const count = await Booking.countDocuments();
    const bookingRef = `GM-${new Date().toISOString().slice(2, 7).replace("-", "")}-${String(
      count + 1
    ).padStart(2, "0")}`;

    const doc = await Booking.create({
      ...req.body,
      bookingRef,
      userId: req.user?.sub || undefined,
    });

    req.app.get("io")?.emit("booking:changed", { action: "created", booking: doc });
    res.status(201).json(doc);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// UPDATE booking (Client can edit their own guests/notes; Manager can edit any & status)
router.put("/:id", requireAuth, async (req, res) => {
  try {
    const existing = await Booking.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: "Booking not found" });

    const isOwner = existing.userId && existing.userId.toString() === req.user.sub;
    if (req.user.role !== "manager" && !isOwner) {
      return res.status(403).json({ error: "Not authorized to update this booking" });
    }

    const allowedFields =
      req.user.role === "manager"
        ? ["status", "guestCount", "shift", "eventDate", "venueId", "notes", "financials"]
        : ["guestCount", "shift", "notes"];

    for (const key of allowedFields) {
      if (req.body[key] !== undefined) existing[key] = req.body[key];
    }

    await existing.save();
    req.app.get("io")?.emit("booking:changed", { action: "updated", booking: existing });
    res.json(existing);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE booking (Owner or Manager)
router.delete("/:id", requireAuth, async (req, res) => {
  const existing = await Booking.findById(req.params.id);
  if (!existing) return res.status(404).json({ error: "Booking not found" });

  const isOwner = existing.userId && existing.userId.toString() === req.user.sub;
  if (req.user.role !== "manager" && !isOwner) {
    return res.status(403).json({ error: "Not authorized to delete this booking" });
  }

  await existing.deleteOne();
  req.app.get("io")?.emit("booking:changed", { action: "deleted", id: req.params.id });
  res.json({ deleted: true, id: req.params.id });
});

module.exports = router;
