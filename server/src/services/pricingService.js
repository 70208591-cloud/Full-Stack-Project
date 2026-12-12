const MENU_TIERS = {
  dastarkhwan: { name: "Classic Dastarkhwan", rate: 3200 },
  mughlai: { name: "Royal Mughlai & Grill", rate: 4450 },
  continental: { name: "Garden Continental & Grazing", rate: 5300 },
};

const ADDON_RATES = {
  florals: 165000,
  acoustic: 85000,
  valet: 55000,
  bridal: 45000,
};

function calculateEventEstimate({ baseRate, shift = "evening", guestCount, menuTier = "dastarkhwan", addons = [] }) {
  if (!Number.isFinite(baseRate) || baseRate < 0) {
    throw new Error("Valid baseRate is required");
  }
  if (!Number.isFinite(guestCount) || guestCount < 20) {
    throw new Error("guestCount must be at least 20");
  }
  const tier = MENU_TIERS[menuTier] || MENU_TIERS.dastarkhwan;

  let shiftMultiplier = 1;
  if (shift === "lunch") shiftMultiplier = 0.85;
  else if (shift === "fullday") shiftMultiplier = 1.45;

  const venueCost = Math.round(baseRate * shiftMultiplier);
  const cateringCost = guestCount * tier.rate;
  const addonsTotal = addons.reduce((sum, key) => sum + (ADDON_RATES[key] || 0), 0);
  const subtotal = venueCost + cateringCost + addonsTotal;
  const serviceCharge = Math.round(subtotal * 0.1);
  const grandTotal = subtotal + serviceCharge;

  return {
    venueCost,
    cateringCost,
    addonsTotal,
    serviceCharge,
    grandTotal,
    perGuest: Math.round(grandTotal / guestCount),
  };
}

function hasSlotConflict(existingBookings, venueId, eventDate, shift) {
  return existingBookings.some((b) => {
    if (b.venueId !== venueId || b.eventDate !== eventDate) return false;
    if (b.status === "visit" || b.status === "cancelled") return false;
    if (shift === "fullday" || b.shift === "fullday") return true;
    return b.shift === shift;
  });
}

module.exports = {
  MENU_TIERS,
  ADDON_RATES,
  calculateEventEstimate,
  hasSlotConflict,
};
