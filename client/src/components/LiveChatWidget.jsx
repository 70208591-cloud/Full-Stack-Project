import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import { sendRealtimeMessage, subscribeRealtime } from "../services/socket";

export default function LiveChatWidget({ onBookingSync, onWsStatus }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [wsMode, setWsMode] = useState("cross-tab");
  const bottomRef = useRef(null);

  useEffect(() => {
    api.getMessages().then(setMessages);

    const unsubscribe = subscribeRealtime({
      onConnectionState: (mode) => {
        setWsMode(mode);
        onWsStatus?.(mode);
      },
      onChatMessage: (msg) => {
        setMessages((prev) => {
          if (prev.some((m) => m._id === msg._id)) return prev;
          return [...prev, msg];
        });
      },
      onBookingChanged: () => {
        onBookingSync?.();
      },
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open]);

  function handleSend(e) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;

    const res = sendRealtimeMessage({
      senderName: user?.name || "Guest Visitor",
      senderRole: user?.role === "manager" ? "manager" : "client",
      text: trimmed,
    });

    if (res.message) {
      setMessages((prev) => [...prev, res.message]);
    }
    setText("");
  }

  return (
    <>
      {open && (
        <aside className="chat-panel" aria-label="Live WebSocket Concierge Chat">
          <div className="chat-panel__head">
            <div>
              <strong style={{ display: "block", fontSize: "14px" }}>Live Event Concierge</strong>
              <span className="mono" style={{ color: "#c8a273", fontSize: "11px" }}>
                {wsMode === "socket-live" ? "Socket.IO Connected" : "Multi-Tab Live Sync"}
              </span>
            </div>
            <button
              type="button"
              className="icon-close"
              style={{ color: "#1c1b18" }}
              onClick={() => setOpen(false)}
              aria-label="Close chat"
            >
              ✕
            </button>
          </div>

          <div className="chat-panel__messages">
            {messages.map((m) => (
              <div
                key={m._id}
                className={`chat-bubble ${
                  m.senderRole === "manager" ? "chat-bubble--manager" : "chat-bubble--client"
                }`}
              >
                <span className="chat-bubble__meta">
                  {m.senderName} · {m.senderRole}
                </span>
                <div>{m.text}</div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          <form className="chat-panel__form" onSubmit={handleSend}>
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={`Message as ${user?.role === "manager" ? "Manager" : "Client"}...`}
            />
            <button type="submit" className="btn btn--primary btn--sm">
              Send
            </button>
          </form>
        </aside>
      )}

      <button type="button" className="chat-fab" onClick={() => setOpen((v) => !v)}>
        <span className="ws-dot" />
        <span>{open ? "Close Concierge" : "Live Concierge Chat"}</span>
      </button>
    </>
  );
}
