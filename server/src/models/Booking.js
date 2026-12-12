const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    bookingRef: { type: String, required: true, unique: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: false },
    client: {
      name: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
      email: { type: String, trim: true, default: "" },
      eventType: { type: String, required: true, trim: true },
    },
    venueId: { type: String, required: true },
    eventDate: { type: String, required: true }, // YYYY-MM-DD
    shift: { type: String, enum: ["lunch", "evening", "fullday"], required: true },
    guestCount: { type: Number, required: true, min: 20, max: 1500 },
    package: {
      menuTier: { type: String, enum: ["dastarkhwan", "mughlai", "continental"], default: "dastarkhwan" },
      addons: [{ type: String }],
    },
    financials: {
      estimatedTotal: { type: Number, required: true, min: 0 },
      currency: { type: String, default: "PKR" },
    },
    status: { type: String, enum: ["visit", "hold", "confirmed", "cancelled"], default: "visit" },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

bookingSchema.index({ venueId: 1, eventDate: 1, shift: 1 });

module.exports = mongoose.model("Booking", bookingSchema);
