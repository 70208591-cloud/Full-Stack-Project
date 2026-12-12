import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { formatPKR } from "../data/venues";

export default function InquiryDrawer({ open, prefill, venues, onClose, onSubmit }) {
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [eventType, setEventType] = useState("Wedding / Valima");
  const [venueId, setVenueId] = useState("grand-courtyard");
  const [eventDate, setEventDate] = useState("2026-12-12");
  const [shift, setShift] = useState("evening");
  const [guestCount, setGuestCount] = useState(350);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(user?.name || "");
    setPhone(user?.phone || "");
    if (prefill?.venueId) setVenueId(prefill.venueId);
    if (prefill?.date) setEventDate(prefill.date);
    if (prefill?.shift) setShift(prefill.shift);
    if (prefill?.guests) setGuestCount(Number(prefill.guests));

    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, prefill, user, onClose]);

  if (!open) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const venueObj = venues.find((v) => v.slug === venueId) || venues[0];
      const estimatedTotal = prefill?.grandTotal || (venueObj?.baseRate || 340000) + Number(guestCount) * 3200;

      await onSubmit({
        client: {
          name: name.trim(),
          phone: phone.trim(),
          email: user?.email || "",
          eventType,
        },
        venueId,
        eventDate,
        shift,
        guestCount: Number(guestCount),
        package: {
          menuTier: prefill?.menuTier || "dastarkhwan",
          addons: prefill?.addons || [],
        },
        financials: { estimatedTotal, currency: "PKR" },
        status: prefill?.status || "visit",
        notes: notes.trim() || "Walkthrough & tasting requested via web.",
      });
      setNotes("");
      onClose();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="drawer-backdrop"
      onClick={(e) => {
        if (e.target.classList.contains("drawer-backdrop")) onClose();
      }}
    >
      <div className="drawer" role="dialog" aria-modal="true" aria-labelledby="drawerTitle">
        <div className="drawer__head">
          <div>
            <span className="mono">PRIVATE CONSULTATION &amp; HOLD</span>
            <h3 id="drawerTitle">Reserve a Walkthrough or Date Hold</h3>
          </div>
          <button type="button" className="icon-close" onClick={onClose} aria-label="Close drawer">
            ✕
          </button>
        </div>

        <form className="drawer__form" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="inqName">Your Full Name</label>
            <input
              id="inqName"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Hamza & Family / Ayesha Khan"
              required
            />
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor="inqPhone">Phone / WhatsApp</label>
              <input
                id="inqPhone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+92 300 0000000"
                required
              />
            </div>
            <div className="field">
              <label htmlFor="inqEventType">Occasion</label>
              <select id="inqEventType" value={eventType} onChange={(e) => setEventType(e.target.value)}>
                <option value="Wedding / Valima">Wedding / Valima</option>
                <option value="Nikah & Lunch">Nikah &amp; Lunch</option>
                <option value="Mehndi / Dholki">Mehndi / Dholki</option>
                <option value="Corporate Gala">Corporate Gala</option>
                <option value="Private Milestone">Private Milestone</option>
              </select>
            </div>
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor="inqVenue">Preferred Space</label>
              <select id="inqVenue" value={venueId} onChange={(e) => setVenueId(e.target.value)}>
                {venues.map((v) => (
                  <option key={v.slug} value={v.slug}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="inqDate">Target Date</label>
              <input
                id="inqDate"
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor="inqShift">Shift</label>
              <select id="inqShift" value={shift} onChange={(e) => setShift(e.target.value)}>
                <option value="evening">Evening Reception</option>
                <option value="lunch">Daylight Lunch</option>
                <option value="fullday">Full-Day Buyout</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="inqGuests">Guests</label>
              <input
                id="inqGuests"
                type="number"
                min="50"
                max="950"
                value={guestCount}
                onChange={(e) => setGuestCount(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="inqNotes">Menu Tasting or Decor Notes</label>
            <textarea
              id="inqNotes"
              rows="3"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Preferred seating style, floral palette, or culinary tasting notes..."
            />
          </div>

          {prefill?.estimateSummary && (
            <div className="drawer__summary">
              <strong>Attached Proposal:</strong> {prefill.estimateSummary} ({formatPKR(prefill.grandTotal)})
            </div>
          )}

          <button type="submit" className="btn btn--primary btn--full" disabled={submitting}>
            {submitting ? "Saving..." : "Submit Request"}
          </button>
        </form>
      </div>
    </div>
  );
}
