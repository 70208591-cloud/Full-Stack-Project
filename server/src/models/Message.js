const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    room: { type: String, default: "concierge-lobby", index: true },
    senderName: { type: String, required: true, trim: true },
    senderRole: { type: String, enum: ["client", "manager"], default: "client" },
    text: { type: String, required: true, trim: true, maxlength: 1000 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Message", messageSchema);
