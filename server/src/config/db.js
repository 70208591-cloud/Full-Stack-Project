const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Venue = require("../models/Venue");
const Booking = require("../models/Booking");
const Message = require("../models/Message");

async function connectAndSeed() {
  const uri = process.env.MONGO_URI || "mongodb://localhost:27017/global_marquee";
  await mongoose.connect(uri);
  console.log("MongoDB connected:", uri);

  const userCount = await User.countDocuments();
  let seededClient = null;
  if (userCount === 0) {
    const managerHash = await bcrypt.hash("Manager@123", 10);
    const clientHash = await bcrypt.hash("Client@123", 10);
    await User.create({
      name: "Tariq Mahmood (Venue Manager)",
      email: "manager@globalmarquee.pk",
      phone: "+92 300 1112233",
      passwordHash: managerHash,
      role: "manager",
    });
    seededClient = await User.create({
      name: "Zainab Qureshi",
      email: "zainab@example.pk",
      phone: "+92 300 4128890",
      passwordHash: clientHash,
      role: "client",
    });
  } else {
    seededClient = await User.findOne({ role: "client" });
  }

  const venueCount = await Venue.countDocuments();
  if (venueCount === 0) {
    await Venue.insertMany([
      {
        slug: "grand-courtyard",
        name: "Grand Courtyard Marquee",
        shortName: "Grand Courtyard",
        kicker: "110 FT × 180 FT · DRAPED LINEN & STONE COURTYARD",
        description:
          "Our flagship clear-span marquee framed by stone arches, draped ivory canopies, and mature courtyard trees. Tailored for Valima receptions, Nikahs, and grand evening celebrations.",
        image: "/assets/hero-marquee.jpg",
        maxSeated: 720,
        maxFloating: 950,
        minGuests: 280,
        ceiling: "24 ft clear height",
        baseRate: 485000,
        amenities: [
          "Ivory acoustic ceiling drapery",
          "Private bridal & groom suites",
          "Dual 250kVA silent power backup",
          "Dedicated Pakistani live kitchen",
          "Retractable garden glass doors",
          "420-car valet arrival forecourt",
        ],
      },
      {
        slug: "royal-pavilion",
        name: "Royal Timber Pavilion",
        shortName: "Royal Pavilion",
        kicker: "82 FT × 125 FT · VAULTED TIMBER & BRONZE",
        description:
          "Framed with warm acoustic timber trusses and arched glazing, the Royal Pavilion offers refined indoor hospitality for formal sit-down weddings and leadership galas.",
        image: "/assets/grand-pavilion.jpg",
        maxSeated: 380,
        maxFloating: 450,
        minGuests: 150,
        ceiling: "20 ft vaulted span",
        baseRate: 340000,
        amenities: [
          "Warm bronze chandeliers",
          "Concealed AV & stage cabling",
          "Climate-controlled pre-function foyer",
          "Private family tea lounge",
          "Wheelchair-accessible stone ramp",
          "Dedicated service pantry",
        ],
      },
      {
        slug: "heritage-lawn",
        name: "Heritage Olive Courtyard",
        shortName: "Heritage Courtyard",
        kicker: "60 FT × 85 FT · OPEN-AIR TERRACOTTA & LANTERNS",
        description:
          "An intimate sunlit courtyard with terracotta planters, olive trees, woven cane seating, and brass lanterns — crafted for Mehndis, dholkis, daytime Nikahs, and Qawwali nights.",
        image: "/assets/courtyard-lounge.jpg",
        maxSeated: 180,
        maxFloating: 220,
        minGuests: 70,
        ceiling: "Open sky + optional canopy",
        baseRate: 215000,
        amenities: [
          "Hand-thrown terracotta planters",
          "Rain-ready tensile sail option",
          "Built-in acoustic stage plinth",
          "Outdoor brass lantern grid",
          "Live chaat & chai kiosk bay",
          "Private orchard portrait walk",
        ],
      },
    ]);
  }

  const bookingCount = await Booking.countDocuments();
  if (bookingCount === 0) {
    await Booking.insertMany([
      {
        bookingRef: "GM-2612-01",
        userId: seededClient?._id,
        client: {
          name: "Zainab & Bilal Qureshi",
          phone: "+92 300 4128890",
          email: "zainab@example.pk",
          eventType: "Wedding / Valima",
        },
        venueId: "royal-pavilion",
        eventDate: "2026-12-12",
        shift: "evening",
        guestCount: 340,
        package: { menuTier: "mughlai", addons: ["florals", "valet"] },
        financials: { estimatedTotal: 2280300, currency: "PKR" },
        status: "confirmed",
        notes: "Ivory runner tables, Mutton Qorma & Live BBQ stations.",
      },
      {
        bookingRef: "GM-2612-02",
        client: {
          name: "Dr. Farooq & Family",
          phone: "+92 321 8451203",
          eventType: "Nikah & Lunch",
        },
        venueId: "heritage-lawn",
        eventDate: "2026-12-12",
        shift: "evening",
        guestCount: 160,
        package: { menuTier: "dastarkhwan", addons: ["florals", "acoustic"] },
        financials: { estimatedTotal: 1074700, currency: "PKR" },
        status: "hold",
        notes: "48h soft hold awaiting family confirmation.",
      },
      {
        bookingRef: "GM-2612-03",
        client: {
          name: "Indus Ventures Annual Gala",
          phone: "+92 333 9014421",
          eventType: "Corporate Gala",
        },
        venueId: "grand-courtyard",
        eventDate: "2026-12-19",
        shift: "fullday",
        guestCount: 520,
        package: { menuTier: "continental", addons: ["acoustic", "valet"] },
        financials: { estimatedTotal: 3959175, currency: "PKR" },
        status: "confirmed",
        notes: "Keynote lectern + Signature Pakistani Banquet dinner.",
      },
      {
        bookingRef: "GM-2612-04",
        userId: seededClient?._id,
        client: {
          name: "Mahnoor Siddiqui",
          phone: "+92 345 2291044",
          eventType: "Mehndi / Dholki",
        },
        venueId: "heritage-lawn",
        eventDate: "2026-12-26",
        shift: "lunch",
        guestCount: 185,
        package: { menuTier: "dastarkhwan", addons: ["florals"] },
        financials: { estimatedTotal: 1033725, currency: "PKR" },
        status: "visit",
        notes: "Requested tasting of Kashmiri Chai, Chaat & Gol Gappey bar.",
      },
    ]);
  }

  const msgCount = await Message.countDocuments();
  if (msgCount === 0) {
    await Message.create({
      room: "concierge-lobby",
      senderName: "Tariq · Global Marquee Concierge",
      senderRole: "manager",
      text: "Assalam-o-Alaikum! Welcome to Global Marquee. Ask us about Dec/Jan dates, Pakistani menu tastings, or venue walkthroughs.",
    });
  }
}

module.exports = { connectAndSeed };
