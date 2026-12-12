import { io } from "socket.io-client";
import { api, subscribeFallbackBus } from "./api";

const SOCKET_URL = import.meta.env.VITE_API_URL || undefined;

let socket = null;

export function getSocket() {
  if (!socket) {
    socket = io(SOCKET_URL, {
      autoConnect: true,
      reconnectionAttempts: 2,
      timeout: 2500,
    });
  }
  return socket;
}

export function subscribeRealtime({ onChatMessage, onPresence, onBookingChanged, onConnectionState }) {
  const s = getSocket();

  const handleConnect = () => onConnectionState?.("socket-live");
  const handleDisconnect = () => onConnectionState?.("cross-tab");
  const handleConnectError = () => onConnectionState?.("cross-tab");

  s.on("connect", handleConnect);
  s.on("disconnect", handleDisconnect);
  s.on("connect_error", handleConnectError);

  if (onChatMessage) s.on("chat:message", onChatMessage);
  if (onPresence) s.on("presence:count", onPresence);
  if (onBookingChanged) s.on("booking:changed", onBookingChanged);

  // BroadcastChannel fallback so multi-client communication works even on static Vercel preview
  const unsubBus = subscribeFallbackBus((evt) => {
    if (evt?.type === "chat:message" && onChatMessage) {
      const latest = Array.isArray(evt.payload) ? evt.payload[evt.payload.length - 1] : evt.payload;
      if (latest) onChatMessage(latest);
    }
    if (evt?.type === "booking:changed" && onBookingChanged) {
      onBookingChanged(evt.payload);
    }
  });

  return () => {
    s.off("connect", handleConnect);
    s.off("disconnect", handleDisconnect);
    s.off("connect_error", handleConnectError);
    if (onChatMessage) s.off("chat:message", onChatMessage);
    if (onPresence) s.off("presence:count", onPresence);
    if (onBookingChanged) s.off("booking:changed", onBookingChanged);
    unsubBus();
  };
}

export function sendRealtimeMessage(payload) {
  const s = getSocket();
  if (s.connected) {
    s.emit("chat:send", payload);
    return { deliveredVia: "socketio" };
  }
  const saved = api.saveDemoMessage({
    _id: "msg-" + Date.now(),
    senderName: payload.senderName,
    senderRole: payload.senderRole,
    text: payload.text,
    createdAt: new Date().toISOString(),
  });
  return { deliveredVia: "broadcast", message: saved };
}
