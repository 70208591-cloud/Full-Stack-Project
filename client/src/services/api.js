import { INITIAL_VENUES } from "../data/venues";

const API_BASE = import.meta.env.VITE_API_URL || "";
const LS_TOKEN = "global_marquee_jwt_token";
const LS_USER = "global_marquee_user_profile";
const LS_BOOKINGS = "global_marquee_bookings_v2";
const LS_VENUES = "global_marquee_venues_v2";
const LS_MESSAGES = "global_marquee_messages_v2";

const SEED_BOOKINGS = [
  {
    _id: "6748b1c9e4b0a12d9c001011",
    bookingRef: "GM-2612-01",
    userId: "demo-client-1",
    client: { name: "Zainab & Bilal Qureshi", phone: "+92 300 4128890", email: "zainab@example.pk", eventType: "Wedding / Valima" },
    venueId: "royal-pavilion",
    eventDate: "2026-12-12",
    shift: "evening",
    guestCount: 340,
    package: { menuTier: "mughlai", addons: ["florals", "valet"] },
    financials: { estimatedTotal: 2280300, currency: "PKR" },
    status: "confirmed",
    notes: "Ivory runner tables, Mutton Qorma & Live BBQ stations.",
    createdAt: "2026-11-18T14:20:00Z",
  },
  {
    _id: "6748b1c9e4b0a12d9c001012",
    bookingRef: "GM-2612-02",
    userId: "demo-client-2",
    client: { name: "Dr. Farooq & Family", phone: "+92 321 8451203", email: "farooq@example.pk", eventType: "Nikah & Lunch" },
    venueId: "heritage-lawn",
    eventDate: "2026-12-12",
    shift: "evening",
    guestCount: 160,
    package: { menuTier: "dastarkhwan", addons: ["florals", "acoustic"] },
    financials: { estimatedTotal: 1074700, currency: "PKR" },
    status: "hold",
    notes: "48h soft hold awaiting family confirmation.",
    createdAt: "2026-11-26T09:45:00Z",
  },
  {
    _id: "6748b1c9e4b0a12d9c001013",
    bookingRef: "GM-2612-03",
    userId: "demo-client-3",
    client: { name: "Indus Ventures Annual Gala", phone: "+92 333 9014421", email: "events@indus.pk", eventType: "Corporate Gala" },
    venueId: "grand-courtyard",
    eventDate: "2026-12-19",
    shift: "fullday",
    guestCount: 520,
    package: { menuTier: "continental", addons: ["acoustic", "valet"] },
    financials: { estimatedTotal: 3959175, currency: "PKR" },
    status: "confirmed",
    notes: "Keynote lectern + Signature Pakistani Banquet dinner.",
    createdAt: "2026-11-12T11:05:00Z",
  },
  {
    _id: "6748b1c9e4b0a12d9c001014",
    bookingRef: "GM-2612-04",
    userId: "demo-client-1",
    client: { name: "Mahnoor Siddiqui", phone: "+92 345 2291044", email: "zainab@example.pk", eventType: "Mehndi / Dholki" },
    venueId: "heritage-lawn",
    eventDate: "2026-12-26",
    shift: "lunch",
    guestCount: 185,
    package: { menuTier: "dastarkhwan", addons: ["florals"] },
    financials: { estimatedTotal: 1033725, currency: "PKR" },
    status: "visit",
    notes: "Requested tasting of Kashmiri Chai, Chaat & Gol Gappey bar.",
    createdAt: "2026-11-27T16:10:00Z",
  },
];

const SEED_MESSAGES = [
  {
    _id: "msg-seed-1",
    senderName: "Tariq · Global Marquee Concierge",
    senderRole: "manager",
    text: "Assalam-o-Alaikum! Welcome to Global Marquee. Ask us about Dec/Jan dates, Pakistani menu tastings, or venue walkthroughs.",
    createdAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
  },
];

const channel = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("global_marquee_realtime_bus") : null;

function readLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  localStorage.setItem(key, JSON.stringify(fallback));
  return structuredClone(fallback);
}

function writeLocal(key, data, eventType) {
  localStorage.setItem(key, JSON.stringify(data));
  if (channel && eventType) {
    channel.postMessage({ type: eventType, payload: data });
  }
}

export function subscribeFallbackBus(handler) {
  if (!channel) return () => {};
  const listener = (e) => handler(e.data);
  channel.addEventListener("message", listener);
  return () => channel.removeEventListener("message", listener);
}

export function getStoredSession() {
  try {
    const token = localStorage.getItem(LS_TOKEN);
    const user = JSON.parse(localStorage.getItem(LS_USER) || "null");
    return { token, user };
  } catch {
    return { token: null, user: null };
  }
}

export function saveSession(token, user) {
  if (token && user) {
    localStorage.setItem(LS_TOKEN, token);
    localStorage.setItem(LS_USER, JSON.stringify(user));
  } else {
    localStorage.removeItem(LS_TOKEN);
    localStorage.removeItem(LS_USER);
  }
}

async function apiFetch(path, options = {}) {
  const { token } = getStoredSession();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    throw new Error("NO_BACKEND_JSON");
  }
  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data.error || "Request failed");
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  // AUTH
  async login({ email, password }) {
    try {
      const data = await apiFetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      saveSession(data.token, data.user);
      return { ...data, mode: "live" };
    } catch (err) {
      if (err.status) throw err;
      // Preview fallback for static Vercel demo
      const isManager = email.toLowerCase().includes("manager");
      const demoUser = {
        _id: isManager ? "demo-manager-1" : "demo-client-1",
        name: isManager ? "Tariq Mahmood (Venue Manager)" : "Zainab Qureshi",
        email: email.toLowerCase(),
        phone: "+92 300 4128890",
        role: isManager ? "manager" : "client",
      };
      const demoToken = "demo-jwt-token";
      saveSession(demoToken, demoUser);
      return { user: demoUser, token: demoToken, mode: "demo" };
    }
  },

  async register({ name, email, phone, password, role }) {
    try {
      const data = await apiFetch("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ name, email, phone, password, role }),
      });
      saveSession(data.token, data.user);
      return { ...data, mode: "live" };
    } catch (err) {
      if (err.status) throw err;
      const demoUser = {
        _id: "demo-" + Math.random().toString(16).slice(2, 10),
        name,
        email: email.toLowerCase(),
        phone,
        role: role === "manager" ? "manager" : "client",
      };
      const demoToken = "demo-jwt-token";
      saveSession(demoToken, demoUser);
      return { user: demoUser, token: demoToken, mode: "demo" };
    }
  },

  // VENUES (CRUD)
  async getVenues() {
    try {
      return await apiFetch("/api/venues");
    } catch {
      return readLocal(LS_VENUES, INITIAL_VENUES);
    }
  },

  async createVenue(venuePayload) {
    try {
      return await apiFetch("/api/venues", {
        method: "POST",
        body: JSON.stringify(venuePayload),
      });
    } catch (err) {
      if (err.status) throw err;
      const list = [...readLocal(LS_VENUES, INITIAL_VENUES), venuePayload];
      writeLocal(LS_VENUES, list, "venues:changed");
      return venuePayload;
    }
  },

  async updateVenue(slug, updates) {
    try {
      return await apiFetch(`/api/venues/${slug}`, {
        method: "PUT",
        body: JSON.stringify(updates),
      });
    } catch (err) {
      if (err.status) throw err;
      const list = readLocal(LS_VENUES, INITIAL_VENUES).map((v) =>
        v.slug === slug ? { ...v, ...updates } : v
      );
      writeLocal(LS_VENUES, list, "venues:changed");
      return list.find((v) => v.slug === slug);
    }
  },

  async deleteVenue(slug) {
    try {
      return await apiFetch(`/api/venues/${slug}`, { method: "DELETE" });
    } catch (err) {
      if (err.status) throw err;
      const list = readLocal(LS_VENUES, INITIAL_VENUES).filter((v) => v.slug !== slug);
      writeLocal(LS_VENUES, list, "venues:changed");
      return { deleted: true, slug };
    }
  },

  // BOOKINGS (CRUD)
  async getBookings() {
    try {
      return await apiFetch("/api/bookings");
    } catch {
      const { user } = getStoredSession();
      const all = readLocal(LS_BOOKINGS, SEED_BOOKINGS);
      if (!user) return all;
      if (user.role === "manager") return all;
      return all.filter((b) => b.userId === user._id || b.client?.email === user.email);
    }
  },

  async getAllBookingsForAvailability() {
    try {
      return await apiFetch("/api/bookings");
    } catch {
      return readLocal(LS_BOOKINGS, SEED_BOOKINGS);
    }
  },

  async createBooking(payload) {
    try {
      return await apiFetch("/api/bookings", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    } catch (err) {
      if (err.status) throw err;
      const { user } = getStoredSession();
      const all = readLocal(LS_BOOKINGS, SEED_BOOKINGS);
      const doc = {
        _id: Math.random().toString(16).slice(2, 14).padEnd(24, "0"),
        bookingRef: `ZYT-2612-${String(all.length + 1).padStart(2, "0")}`,
        userId: user?._id || "demo-client-1",
        ...payload,
        status: payload.status || "visit",
        createdAt: new Date().toISOString(),
      };
      const next = [doc, ...all];
      writeLocal(LS_BOOKINGS, next, "booking:changed");
      return doc;
    }
  },

  async updateBooking(id, updates) {
    try {
      return await apiFetch(`/api/bookings/${id}`, {
        method: "PUT",
        body: JSON.stringify(updates),
      });
    } catch (err) {
      if (err.status) throw err;
      const all = readLocal(LS_BOOKINGS, SEED_BOOKINGS).map((b) =>
        b._id === id ? { ...b, ...updates } : b
      );
      writeLocal(LS_BOOKINGS, all, "booking:changed");
      return all.find((b) => b._id === id);
    }
  },

  async deleteBooking(id) {
    try {
      return await apiFetch(`/api/bookings/${id}`, { method: "DELETE" });
    } catch (err) {
      if (err.status) throw err;
      const all = readLocal(LS_BOOKINGS, SEED_BOOKINGS).filter((b) => b._id !== id);
      writeLocal(LS_BOOKINGS, all, "booking:changed");
      return { deleted: true, id };
    }
  },

  // MESSAGES (WebSocket + REST CRUD)
  async getMessages() {
    try {
      return await apiFetch("/api/messages");
    } catch {
      return readLocal(LS_MESSAGES, SEED_MESSAGES);
    }
  },

  async deleteMessage(id) {
    try {
      return await apiFetch(`/api/messages/${id}`, { method: "DELETE" });
    } catch (err) {
      if (err.status) throw err;
      const list = readLocal(LS_MESSAGES, SEED_MESSAGES).filter((m) => m._id !== id);
      writeLocal(LS_MESSAGES, list, "chat:deleted");
      return { deleted: true, id };
    }
  },

  saveDemoMessage(msg) {
    const all = readLocal(LS_MESSAGES, SEED_MESSAGES);
    const next = [...all, msg];
    writeLocal(LS_MESSAGES, next, "chat:message");
    return msg;
  },
};
