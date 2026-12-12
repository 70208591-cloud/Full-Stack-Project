import { ADDONS, MENU_TIERS } from "../data/venues.js";

export function getSlotStatus(bookings, venueSlug, dateStr, shift) {
  const conflict = bookings.find((b) => {
    if (b.venueId !== venueSlug || b.eventDate !== dateStr) return false;
    if (b.status === "visit" || b.status === "cancelled") return false;
    if (shift === "fullday" || b.shift === "fullday") return true;
    return b.shift === shift;
  });
  if (!conflict) return { code: "open", label: "Available" };
  if (conflict.status === "hold") return { code: "hold", label: "Soft Hold (48h)" };
  return { code: "booked", label: "Reserved" };
}

export function calculateProposal({ venue, shift, guests, menuTier, selectedAddons }) {
  const tier = MENU_TIERS[menuTier] || MENU_TIERS.dastarkhwan;

  let mult = 1;
  let shiftNote = "Standard Evening";
  if (shift === "lunch") {
    mult = 0.85;
    shiftNote = "Daylight -15%";
  } else if (shift === "fullday") {
    mult = 1.45;
    shiftNote = "Full-Day Buyout";
  }

  const venueCost = Math.round(venue.baseRate * mult);
  const cateringCost = guests * tier.rate;
  const addonItems = selectedAddons.filter((k) => ADDONS[k]).map((k) => ({ key: k, ...ADDONS[k] }));
  const addonsTotal = addonItems.reduce((s, a) => s + a.price, 0);
  const subtotal = venueCost + cateringCost + addonsTotal;
  const serviceCharge = Math.round(subtotal * 0.1);
  const grandTotal = subtotal + serviceCharge;
  const perGuest = Math.round(grandTotal / guests);

  return {
    venue,
    tier,
    shiftNote,
    venueCost,
    cateringCost,
    addonItems,
    serviceCharge,
    grandTotal,
    perGuest,
  };
}
