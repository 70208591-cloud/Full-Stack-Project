const test = require("node:test");
const assert = require("node:assert/strict");
const {
  calculateEventEstimate,
  hasSlotConflict,
} = require("../src/services/pricingService");
const {
  signToken,
  requireAuth,
  requireRole,
} = require("../src/middleware/auth");

test("Unit: calculateEventEstimate computes evening reception total with 10% service charge", () => {
  const res = calculateEventEstimate({
    baseRate: 485000,
    shift: "evening",
    guestCount: 400,
    menuTier: "dastarkhwan",
    addons: ["florals", "valet"],
  });

  // 485,000 + (400 * 3,200 = 1,280,000) + 165,000 + 55,000 = 1,985,000
  // + 10% service (198,500) = 2,183,500
  assert.equal(res.venueCost, 485000);
  assert.equal(res.cateringCost, 1280000);
  assert.equal(res.addonsTotal, 220000);
  assert.equal(res.serviceCharge, 198500);
  assert.equal(res.grandTotal, 2183500);
});

test("Unit: calculateEventEstimate applies 15% daylight lunch discount and 45% full-day buyout", () => {
  const lunch = calculateEventEstimate({
    baseRate: 200000,
    shift: "lunch",
    guestCount: 100,
    menuTier: "dastarkhwan",
  });
  const fullday = calculateEventEstimate({
    baseRate: 200000,
    shift: "fullday",
    guestCount: 100,
    menuTier: "dastarkhwan",
  });

  assert.equal(lunch.venueCost, 170000);
  assert.equal(fullday.venueCost, 290000);
});

test("Unit: calculateEventEstimate rejects guestCount below 20", () => {
  assert.throws(
    () => calculateEventEstimate({ baseRate: 200000, guestCount: 10 }),
    /guestCount must be at least 20/
  );
});

test("Unit: hasSlotConflict detects full-day overlap and ignores visit/cancelled records", () => {
  const existing = [
    { venueId: "qasr-pavilion", eventDate: "2026-12-12", shift: "evening", status: "confirmed" },
    { venueId: "olive-lawn", eventDate: "2026-12-12", shift: "lunch", status: "visit" },
    { venueId: "terracotta-courtyard", eventDate: "2026-12-12", shift: "evening", status: "cancelled" },
  ];

  assert.equal(hasSlotConflict(existing, "qasr-pavilion", "2026-12-12", "evening"), true);
  assert.equal(hasSlotConflict(existing, "qasr-pavilion", "2026-12-12", "fullday"), true);
  assert.equal(hasSlotConflict(existing, "qasr-pavilion", "2026-12-12", "lunch"), false);
  assert.equal(hasSlotConflict(existing, "olive-lawn", "2026-12-12", "lunch"), false);
  assert.equal(hasSlotConflict(existing, "terracotta-courtyard", "2026-12-12", "evening"), false);
});

test("Unit: JWT auth middleware rejects missing token and enforces manager role", () => {
  const reqNoToken = { headers: {} };
  let statusCode = 0;
  let body = null;
  const res = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(payload) {
      body = payload;
      return this;
    },
  };

  let nextCalled = false;
  requireAuth(reqNoToken, res, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, false);
  assert.equal(statusCode, 401);
  assert.match(body.error, /Authentication required/);

  const clientToken = signToken({
    _id: "u1",
    role: "client",
    name: "Zainab",
    email: "z@example.pk",
  });
  const reqClient = { headers: { authorization: `Bearer ${clientToken}` } };
  requireAuth(reqClient, res, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, true);
  assert.equal(reqClient.user.role, "client");

  let roleNext = false;
  requireRole("manager")(reqClient, res, () => {
    roleNext = true;
  });
  assert.equal(roleNext, false);
  assert.equal(statusCode, 403);
});
