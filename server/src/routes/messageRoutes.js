const express = require("express");
const Message = require("../models/Message");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

// READ concierge messages
router.get("/", async (req, res) => {
  const room = req.query.room || "concierge-lobby";
  const messages = await Message.find({ room }).sort({ createdAt: 1 }).limit(60);
  res.json(messages);
});

// CREATE concierge message via REST (in addition to WebSocket)
router.post("/", async (req, res) => {
  try {
    const text = String(req.body?.text || "").trim();
    if (!text) {
      return res.status(400).json({ error: "Message text is required." });
    }
    const saved = await Message.create({
      room: req.body?.room || "concierge-lobby",
      senderName: String(req.body?.senderName || "Guest").slice(0, 60),
      senderRole: req.body?.senderRole === "manager" ? "manager" : "client",
      text: text.slice(0, 1000),
    });
    req.app.get("io")?.to(saved.room).emit("chat:message", saved);
    return res.status(201).json(saved);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

// UPDATE concierge message (Manager moderation)
router.put("/:id", requireAuth, requireRole("manager"), async (req, res) => {
  const text = String(req.body?.text || "").trim();
  if (!text) return res.status(400).json({ error: "Updated text is required." });

  const updated = await Message.findByIdAndUpdate(
    req.params.id,
    { text: text.slice(0, 1000) },
    { new: true }
  );
  if (!updated) return res.status(404).json({ error: "Message not found." });
  req.app.get("io")?.to(updated.room).emit("chat:updated", updated);
  return res.json(updated);
});

// DELETE concierge message (Manager moderation)
router.delete("/:id", requireAuth, requireRole("manager"), async (req, res) => {
  const deleted = await Message.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ error: "Message not found." });
  req.app.get("io")?.to(deleted.room).emit("chat:deleted", { id: req.params.id });
  return res.json({ deleted: true, id: req.params.id });
});

module.exports = router;
