const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const { createApp } = require("../src/app");
const { installInMemoryFallback } = require("../src/config/inMemoryFallback");
const User = require("../src/models/User");
const Venue = require("../src/models/Venue");
const Booking = require("../src/models/Booking");
const Message = require("../src/models/Message");

let server;
let baseUrl;
let usingRealMongo = false;

test.before(async () => {
  if (process.env.MONGO_URI) {
    usingRealMongo = true;
    await mongoose.connect(process.env.MONGO_URI);
    await Promise.all([
      User.deleteMany({}),
      Venue.deleteMany({}),
      Booking.deleteMany({}),
      Message.deleteMany({}),
    ]);
    await Venue.create({
      slug: "grand-courtyard",
      name: "Grand Courtyard Marquee",
      shortName: "Grand Courtyard",
      kicker: "110 FT x 180 FT",
      description: "Flagship marquee",
      image: "/assets/hero-marquee.jpg",
      maxSeated: 720,
      maxFloating: 950,
      minGuests: 280,
      ceiling: "24 ft",
      baseRate: 485000,
      amenities: [],
    });
  } else {
    await installInMemoryFallback({ seedDemoData: false });
  }

  const app = createApp("*");
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  if (usingRealMongo) {
    await mongoose.disconnect();
  }
});

test("Integration: Health endpoint returns Global Marquee API status", async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.status, "ok");
  assert.equal(data.service, "global-marquee-api");
});

test("Integration: Auth registration, login, and full CRUD across Bookings, Venues, and Messages", async () => {
  const regClient = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Ayesha Khan",
      email: "ayesha@example.pk",
      phone: "+92 300 5551234",
      password: "Password@123",
      role: "client",
    }),
  });
  assert.equal(regClient.status, 201);
  const clientAuth = await regClient.json();
  assert.ok(clientAuth.token);

  const regManager = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Tariq Manager",
      email: "manager@globalmarquee.pk",
      password: "Password@123",
      role: "manager",
    }),
  });
  assert.equal(regManager.status, 201);
  const managerAuth = await regManager.json();

  // Entity 1: Bookings CRUD
  const createBooking = await fetch(`${baseUrl}/api/bookings`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${clientAuth.token}`,
    },
    body: JSON.stringify({
      client: { name: "Ayesha Khan", phone: "+92 300 5551234", eventType: "Nikah & Lunch" },
      venueId: "grand-courtyard",
      eventDate: "2026-12-20",
      shift: "lunch",
      guestCount: 250,
      financials: { estimatedTotal: 1212250, currency: "PKR" },
      status: "hold",
    }),
  });
  assert.equal(createBooking.status, 201);
  const booking = await createBooking.json();
  assert.equal(booking.guestCount, 250);

  const availRes = await fetch(`${baseUrl}/api/bookings/availability?date=2026-12-20&shift=lunch`);
  const availData = await availRes.json();
  assert.equal(availData.conflicts.length, 1);

  const updBooking = await fetch(`${baseUrl}/api/bookings/${booking._id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${clientAuth.token}`,
    },
    body: JSON.stringify({ guestCount: 310 }),
  });
  assert.equal(updBooking.status, 200);
  assert.equal((await updBooking.json()).guestCount, 310);

  // Entity 2: Venues CRUD
  const clientVenueAttempt = await fetch(`${baseUrl}/api/venues`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${clientAuth.token}`,
    },
    body: JSON.stringify({ slug: "unauthorized-hall", name: "Blocked" }),
  });
  assert.equal(clientVenueAttempt.status, 403);

  const createVenue = await fetch(`${baseUrl}/api/venues`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${managerAuth.token}`,
    },
    body: JSON.stringify({
      slug: "noor-glasshouse",
      name: "Noor Glasshouse",
      shortName: "Noor Glass",
      kicker: "70 x 90 FT",
      description: "Intimate glass space",
      image: "/assets/grand-pavilion.jpg",
      maxSeated: 200,
      maxFloating: 260,
      minGuests: 60,
      ceiling: "18 ft",
      baseRate: 280000,
    }),
  });
  assert.equal(createVenue.status, 201);

  const updVenue = await fetch(`${baseUrl}/api/venues/noor-glasshouse`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${managerAuth.token}`,
    },
    body: JSON.stringify({ baseRate: 295000 }),
  });
  assert.equal(updVenue.status, 200);
  assert.equal((await updVenue.json()).baseRate, 295000);

  const delVenue = await fetch(`${baseUrl}/api/venues/noor-glasshouse`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${managerAuth.token}` },
  });
  assert.equal(delVenue.status, 200);

  // Entity 3: Concierge Messages CRUD
  const createMsg = await fetch(`${baseUrl}/api/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ senderName: "Ayesha", senderRole: "client", text: "Is Mutton Kunna included?" }),
  });
  assert.equal(createMsg.status, 201);
  const msg = await createMsg.json();

  const updMsg = await fetch(`${baseUrl}/api/messages/${msg._id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${managerAuth.token}`,
    },
    body: JSON.stringify({ text: "Is Mutton Kunna included in Royal Mughlai?" }),
  });
  assert.equal(updMsg.status, 200);

  const delMsg = await fetch(`${baseUrl}/api/messages/${msg._id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${managerAuth.token}` },
  });
  assert.equal(delMsg.status, 200);

  const delBooking = await fetch(`${baseUrl}/api/bookings/${booking._id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${clientAuth.token}` },
  });
  assert.equal(delBooking.status, 200);
});
