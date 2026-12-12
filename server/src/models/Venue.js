const mongoose = require("mongoose");

const venueSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    shortName: { type: String, required: true, trim: true },
    kicker: { type: String, required: true },
    description: { type: String, required: true },
    image: { type: String, required: true },
    maxSeated: { type: Number, required: true, min: 20 },
    maxFloating: { type: Number, required: true, min: 20 },
    minGuests: { type: Number, required: true, min: 10 },
    ceiling: { type: String, required: true },
    baseRate: { type: Number, required: true, min: 0 },
    amenities: [{ type: String }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Venue", venueSchema);
