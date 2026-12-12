const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Venue = require("../models/Venue");
const Booking = require("../models/Booking");
const Message = require("../models/Message");

/**
 * Shared in-memory Mongoose model fallback used for offline unit/integration tests
 * and local VS Code previews when a MongoDB daemon is not running on port 27017.
 */
async function installInMemoryFallback({ seedDemoData = true } = {}) {
  const users = [];
  const venues = [
    {
      slug: "grand-courtyard",
      name: "Grand Courtyard Marquee",
      shortName: "Grand Courtyard",
      kicker: "110 FT × 180 FT · DRAPED LINEN & STONE COURTYARD",
      description:
        "Our flagship clear-span marquee framed by stone arches, draped ivory canopies, and mature courtyard trees.",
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
        "Framed with warm acoustic timber trusses and arched glazing for formal sit-down weddings and galas.",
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
      ],
    },
    {
      slug: "heritage-lawn",
      name: "Heritage Olive Courtyard",
      shortName: "Heritage Courtyard",
      kicker: "60 FT × 85 FT · OPEN-AIR TERRACOTTA & LANTERNS",
      description:
        "Sunlit courtyard with terracotta planters, olive trees, woven cane seating, and brass lanterns.",
      image: "/assets/courtyard-lounge.jpg",
      maxSeated: 180,
      maxFloating: 220,
      minGuests: 70,
      ceiling: "Open sky + optional canopy",
      baseRate: 215000,
      amenities: [
        "Hand-thrown terracotta planters",
        "Built-in acoustic stage plinth",
        "Outdoor brass lantern grid",
        "Live chaat & chai kiosk bay",
      ],
    },
  ];
  const bookings = [];
  const messages = [];
  let seq = 1;

  User.findOne = async (q) => users.find((u) => u.email === q.email) || null;
  User.findById = async (id) => users.find((u) => u._id === id) || null;
  User.create = async (doc) => {
    const u = {
      _id: `u_${seq++}`,
      ...doc,
      async verifyPassword(plain) {
        return bcrypt.compare(plain, this.passwordHash);
      },
      toSafeJSON() {
        return { _id: this._id, name: this.name, email: this.email, phone: this.phone, role: this.role };
      },
    };
    users.push(u);
    return u;
  };

  Venue.find = () => ({ sort: async () => venues });
  Venue.create = async (doc) => {
    venues.push(doc);
    return doc;
  };
  Venue.findOneAndUpdate = async ({ slug }, upd) => {
    const v = venues.find((x) => x.slug === slug);
    if (!v) return null;
    Object.assign(v, upd);
    return v;
  };
  Venue.findOneAndDelete = async ({ slug }) => {
    const idx = venues.findIndex((x) => x.slug === slug);
    if (idx === -1) return null;
    return venues.splice(idx, 1)[0];
  };

  Booking.countDocuments = async () => bookings.length;
  Booking.find = (filter = {}) => {
    const result = bookings.filter((b) => {
      if (filter.userId && b.userId !== filter.userId) return false;
      if (filter.eventDate && b.eventDate !== filter.eventDate) return false;
      if (filter.status?.$in && !filter.status.$in.includes(b.status)) return false;
      return true;
    });
    return {
      select: async () => result,
      sort: async () => [...result].reverse(),
    };
  };
  Booking.findById = async (id) => bookings.find((b) => b._id === id) || null;
  Booking.create = async (doc) => {
    const record = {
      _id: `b_${seq++}`,
      ...doc,
      async save() {
        return this;
      },
      async deleteOne() {
        const i = bookings.findIndex((x) => x._id === this._id);
        if (i !== -1) bookings.splice(i, 1);
      },
    };
    bookings.push(record);
    return record;
  };

  Message.find = (filter = {}) => {
    const res = messages.filter((m) => !filter.room || m.room === filter.room);
    return { sort: () => ({ limit: async () => res }) };
  };
  Message.create = async (doc) => {
    const m = {
      _id: `m_${seq++}`,
      room: doc.room || "concierge-lobby",
      createdAt: new Date().toISOString(),
      ...doc,
    };
    messages.push(m);
    return m;
  };
  Message.findByIdAndUpdate = async (id, upd) => {
    const m = messages.find((x) => x._id === id);
    if (!m) return null;
    Object.assign(m, upd);
    return m;
  };
  Message.findByIdAndDelete = async (id) => {
    const i = messages.findIndex((x) => x._id === id);
    if (i === -1) return null;
    return messages.splice(i, 1)[0];
  };

  if (seedDemoData) {
    const client = await User.create({
      name: "Zainab Qureshi",
      email: "zainab@example.pk",
      phone: "+92 300 4128890",
      passwordHash: await bcrypt.hash("Client@123", 10),
      role: "client",
    });
    await User.create({
      name: "Tariq Mahmood (Venue Manager)",
      email: "manager@globalmarquee.pk",
      phone: "+92 300 1112233",
      passwordHash: await bcrypt.hash("Manager@123", 10),
      role: "manager",
    });
    await Booking.create({
      bookingRef: "GM-2612-01",
      userId: client._id,
      client: { name: "Zainab & Bilal Qureshi", phone: "+92 300 4128890", email: "zainab@example.pk", eventType: "Wedding / Valima" },
      venueId: "royal-pavilion",
      eventDate: "2026-12-12",
      shift: "evening",
      guestCount: 340,
      package: { menuTier: "mughlai", addons: ["florals", "valet"] },
      financials: { estimatedTotal: 2280300, currency: "PKR" },
      status: "confirmed",
      notes: "Ivory runner tables, Mutton Qorma & Live BBQ stations.",
    });
    await Booking.create({
      bookingRef: "GM-2612-02",
      client: { name: "Dr. Farooq & Family", phone: "+92 321 8451203", eventType: "Nikah & Lunch" },
      venueId: "heritage-lawn",
      eventDate: "2026-12-12",
      shift: "evening",
      guestCount: 160,
      package: { menuTier: "dastarkhwan", addons: ["florals", "acoustic"] },
      financials: { estimatedTotal: 1074700, currency: "PKR" },
      status: "hold",
      notes: "48h soft hold awaiting family confirmation.",
    });
    await Message.create({
      room: "concierge-lobby",
      senderName: "Tariq · Global Marquee Concierge",
      senderRole: "manager",
      text: "Assalam-o-Alaikum! Welcome to Global Marquee. Ask us about Dec/Jan dates, Pakistani menu tastings, or venue walkthroughs.",
    });
  }
}

module.exports = { installInMemoryFallback };
