import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import { SHIFT_LABELS, formatPKR } from "../data/venues";

export default function MyBookingsPage({ venues, onOpenInquiry, onToast }) {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editGuests, setEditGuests] = useState(300);
  const [editNotes, setEditNotes] = useState("");

  const loadMine = useCallback(async () => {
    const list = await api.getBookings();
    setBookings(list);
  }, []);

  useEffect(() => {
    loadMine();
  }, [loadMine, user]);

  function startEdit(b) {
    setEditingId(b._id);
    setEditGuests(b.guestCount);
    setEditNotes(b.notes || "");
  }

  async function saveEdit(id) {
    try {
      await api.updateBooking(id, { guestCount: Number(editGuests), notes: editNotes });
      setEditingId(null);
      await loadMine();
      onToast("Booking details updated.");
    } catch (err) {
      onToast(err.message || "Could not update booking.");
    }
  }

  async function handleDelete(id, ref) {
    try {
      await api.deleteBooking(id);
      await loadMine();
      onToast(`Cancelled and removed ${ref}.`);
    } catch (err) {
      onToast(err.message || "Could not cancel booking.");
    }
  }

  return (
    <section className="page-shell">
      <div className="container">
        <div className="manager-header">
          <div>
            <p className="section-index">CLIENT PORTAL · CRUD MANAGEMENT</p>
            <h1 className="section-title">My Bookings &amp; Proposals</h1>
            <p className="manager-sub">
              {user
                ? `Signed in as ${user.name}. Review your holds, update guest counts, or cancel draft inquiries.`
                : "Showing demo client bookings. Sign in or create an account to bind reservations to your profile."}
            </p>
          </div>
          <div style={{ display: "flex", gap: "10px" }}>
            {!user && (
              <Link to="/auth" className="btn btn--ghost btn--sm">
                Sign In / Register
              </Link>
            )}
            <button type="button" className="btn btn--primary btn--sm" onClick={() => onOpenInquiry()}>
              + New Booking Hold
            </button>
          </div>
        </div>

        {bookings.length === 0 ? (
          <div className="config-block">
            <p style={{ margin: 0 }}>No bookings found yet. Create a date hold or request a walkthrough.</p>
          </div>
        ) : (
          <div className="booking-cards-grid">
            {bookings.map((b) => {
              const venue = venues.find((v) => v.slug === b.venueId);
              const badgeClass =
                b.status === "confirmed"
                  ? "badge--open"
                  : b.status === "hold"
                  ? "badge--hold"
                  : "badge--booked";

              return (
                <article key={b._id} className="booking-card">
                  <div className="avail-card__top">
                    <div>
                      <span className="mono" style={{ color: "var(--bronze)" }}>
                        {b.bookingRef} · {b.client?.eventType}
                      </span>
                      <h3 style={{ margin: "4px 0 0", fontFamily: "var(--font-serif)", fontSize: "1.55rem" }}>
                        {venue?.name || b.venueId}
                      </h3>
                    </div>
                    <span className={`badge ${badgeClass}`}>{b.status}</span>
                  </div>

                  <dl className="spec-grid" style={{ margin: 0, padding: "12px 0" }}>
                    <div>
                      <dt>Event Date</dt>
                      <dd className="mono">{b.eventDate}</dd>
                    </div>
                    <div>
                      <dt>Shift</dt>
                      <dd>{SHIFT_LABELS[b.shift] || b.shift}</dd>
                    </div>
                    <div>
                      <dt>Guest Count</dt>
                      <dd className="mono">{b.guestCount} guests</dd>
                    </div>
                    <div>
                      <dt>Estimated Value</dt>
                      <dd className="mono">{formatPKR(b.financials?.estimatedTotal)}</dd>
                    </div>
                  </dl>

                  {editingId === b._id ? (
                    <div className="config-block" style={{ padding: "14px", background: "var(--canvas)" }}>
                      <div className="field">
                        <label>Update Guest Count</label>
                        <input
                          type="number"
                          min="50"
                          max="950"
                          value={editGuests}
                          onChange={(e) => setEditGuests(e.target.value)}
                        />
                      </div>
                      <div className="field">
                        <label>Tasting / Decor Notes</label>
                        <textarea
                          rows="2"
                          value={editNotes}
                          onChange={(e) => setEditNotes(e.target.value)}
                        />
                      </div>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button type="button" className="btn btn--primary btn--sm" onClick={() => saveEdit(b._id)}>
                          Save Changes
                        </button>
                        <button type="button" className="btn btn--ghost btn--sm" onClick={() => setEditingId(null)}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p style={{ margin: 0, fontSize: "13.5px", color: "var(--ink-muted)" }}>
                        <strong>Notes:</strong> {b.notes || "No special notes."}
                      </p>
                      <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
                        <button type="button" className="btn btn--ghost btn--sm" onClick={() => startEdit(b)}>
                          Edit Details
                        </button>
                        <button
                          type="button"
                          className="btn btn--danger btn--sm"
                          onClick={() => handleDelete(b._id, b.bookingRef)}
                        >
                          Cancel Booking
                        </button>
                      </div>
                    </>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
