import test from "node:test";
import assert from "node:assert/strict";
import { calculateProposal, getSlotStatus } from "../src/utils/bookingLogic.js";

test("Client Logic: getSlotStatus returns Available, Soft Hold, or Reserved accurately", () => {
  const bookings = [
    { venueId: "royal-pavilion", eventDate: "2026-12-12", shift: "evening", status: "confirmed" },
    { venueId: "heritage-lawn", eventDate: "2026-12-12", shift: "evening", status: "hold" },
  ];

  assert.equal(getSlotStatus(bookings, "grand-courtyard", "2026-12-12", "evening").code, "open");
  assert.equal(getSlotStatus(bookings, "royal-pavilion", "2026-12-12", "evening").code, "booked");
  assert.equal(getSlotStatus(bookings, "heritage-lawn", "2026-12-12", "evening").code, "hold");
});

test("Client Logic: calculateProposal produces consistent itemized budget and per-guest figure", () => {
  const result = calculateProposal({
    venue: { slug: "royal-pavilion", shortName: "Royal Pavilion", baseRate: 340000 },
    shift: "lunch",
    guests: 200,
    menuTier: "mughlai",
    selectedAddons: ["florals"],
  });

  // 340,000 * 0.85 = 289,000 + (200 * 4,450 = 890,000) + 165,000 = 1,344,000
  // + 10% service (134,400) = 1,478,400 -> 7,392 / guest
  assert.equal(result.venueCost, 289000);
  assert.equal(result.cateringCost, 890000);
  assert.equal(result.serviceCharge, 134400);
  assert.equal(result.grandTotal, 1478400);
  assert.equal(result.perGuest, 7392);
});
