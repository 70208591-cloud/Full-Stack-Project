require("dotenv").config();
const http = require("http");
const { Server } = require("socket.io");

const { createApp } = require("./app");
const { connectAndSeed } = require("./config/db");
const { installInMemoryFallback } = require("./config/inMemoryFallback");
const Message = require("./models/Message");

const PORT = process.env.PORT || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "*";

const app = createApp(CLIENT_ORIGIN);
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: CLIENT_ORIGIN === "*" ? true : CLIENT_ORIGIN.split(","),
    methods: ["GET", "POST", "PUT", "DELETE"],
  },
});

app.set("io", io);

// WebSocket real-time hub: multi-client concierge chat + live presence + booking sync
io.on("connection", (socket) => {
  socket.join("concierge-lobby");
  io.emit("presence:count", io.engine.clientsCount);

  socket.on("chat:send", async (payload) => {
    try {
      const text = String(payload?.text || "").trim().slice(0, 1000);
      if (!text) return;
      const saved = await Message.create({
        room: "concierge-lobby",
        senderName: String(payload?.senderName || "Guest").slice(0, 60),
        senderRole: payload?.senderRole === "manager" ? "manager" : "client",
        text,
      });
      io.to("concierge-lobby").emit("chat:message", saved);
    } catch (err) {
      socket.emit("chat:error", { error: "Could not deliver message" });
    }
  });

  socket.on("disconnect", () => {
    io.emit("presence:count", io.engine.clientsCount);
  });
});

async function start() {
  try {
    await connectAndSeed();
  } catch (err) {
    console.warn(
      `[Global Marquee] MongoDB unavailable (${err.message}). Running with in-memory fallback store so local preview continues smoothly.`
    );
    await installInMemoryFallback({ seedDemoData: true });
  }

  server.listen(PORT, () => {
    console.log(`Global Marquee API + WebSocket running on port ${PORT}`);
  });
}

start();
