import React, { useMemo, useState } from "react";
import FloorplanSvg from "../components/FloorplanSvg";
import {
  ADDONS,
  MENU_TIERS,
  PAKISTANI_MENU_CATEGORIES,
  SHIFT_LABELS,
  formatPKR,
} from "../data/venues";
import { calculateProposal, getSlotStatus } from "../utils/bookingLogic";

export default function HomePage({ venues, bookings, onOpenInquiry, onToast }) {
  const [activeVenueSlug, setActiveVenueSlug] = useState("grand-courtyard");
  const [activeLayout, setActiveLayout] = useState("banquet");
  const [expandedDish, setExpandedDish] = useState("Chicken Malai Boti");

  // Availability state
  const [availDate, setAvailDate] = useState("2026-12-12");
  const [availShift, setAvailShift] = useState("evening");
  const [availGuests, setAvailGuests] = useState(380);

  // Estimator state
  const [estVenueSlug, setEstVenueSlug] = useState("grand-courtyard");
  const [estShift, setEstShift] = useState("evening");
  const [estGuests, setEstGuests] = useState(400);
  const [menuTier, setMenuTier] = useState("dastarkhwan");
  const [selectedAddons, setSelectedAddons] = useState(["florals", "valet"]);

  const activeVenue = useMemo(
    () => venues.find((v) => v.slug === activeVenueSlug) || venues[0],
    [venues, activeVenueSlug]
  );

  function findNextOpenDate(venueSlug, startDateStr, shift) {
    const d = new Date(startDateStr + "T00:00:00");
    for (let i = 1; i <= 45; i++) {
      d.setDate(d.getDate() + 1);
      const iso = d.toISOString().slice(0, 10);
      if (getSlotStatus(bookings, venueSlug, iso, shift).code === "open") return iso;
    }
    return startDateStr;
  }

  const estimate = useMemo(() => {
    const venue = venues.find((v) => v.slug === estVenueSlug) || venues[0];
    if (!venue) return null;
    const calc = calculateProposal({
      venue,
      shift: estShift,
      guests: estGuests,
      menuTier,
      selectedAddons,
    });
    return {
      ...calc,
      summaryText: `${venue.shortName} · ${estGuests} guests · ${SHIFT_LABELS[estShift]} · ${calc.tier.name} · Est. ${formatPKR(calc.grandTotal)}`,
    };
  }, [venues, estVenueSlug, estShift, estGuests, menuTier, selectedAddons]);

  function toggleAddon(key) {
    setSelectedAddons((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  }

  return (
    <>
      {/* Full-Bleed Twilight Hero matching submitted Global Marquee UI/UX */}
      <section className="hero-banner" id="top">
        <div
          className="hero-banner__bg"
          style={{ backgroundImage: `url("/assets/hero-marquee.jpg")` }}
          aria-hidden="true"
        />
        <div className="hero-banner__scrim" aria-hidden="true" />
        <div className="container hero-banner__content">
          <p className="hero-banner__eyebrow">A PLACE FOR YOUR MOST BEAUTIFUL MOMENTS</p>
          <h1 className="hero-banner__title">
            Make Every
            <br />
            <em>Moment</em>
            <br />
            Memorable.
          </h1>
          <p className="hero-banner__lead">
            Celebrate life&apos;s special occasions in an atmosphere of elegance, warmth and
            exceptional Pakistani hospitality.
          </p>

          <div className="hero-banner__actions">
            <button
              type="button"
              className="btn btn--gold"
              onClick={() => onOpenInquiry({ venueId: activeVenue?.slug, date: availDate })}
            >
              Book Your Event ↗
            </button>
            <a href="#venues" className="hero-banner__link">
              Explore Our Venues ↓
            </a>
          </div>
        </div>

        <div className="container hero-banner__footer">
          <span className="mono">01 / 03</span>
          <span className="mono">EXCEPTIONAL PLACES · UNFORGETTABLE EVENTS</span>
        </div>
      </section>

      {/* 01 — Our Venues & Architectural Floor Plans */}
      {activeVenue && (
        <section className="section" id="venues">
          <div className="container">
            <div className="section-head">
              <div>
                <p className="section-index">01 — OUR VENUES</p>
                <h2 className="section-title">Three architectural spaces at Global Marquee.</h2>
              </div>
              <p className="section-aside">
                Every venue features acoustic drapery, bridal suites, silent power backup, and
                dedicated service corridors so hospitality flows effortlessly.
              </p>
            </div>

            <div className="venue-tabs" role="tablist">
              {venues.map((v) => (
                <button
                  key={v.slug}
                  type="button"
                  role="tab"
                  aria-selected={v.slug === activeVenue.slug}
                  className={`venue-tab ${v.slug === activeVenue.slug ? "is-active" : ""}`}
                  onClick={() => setActiveVenueSlug(v.slug)}
                >
                  <span className="venue-tab__name">{v.name}</span>
                  <span className="venue-tab__meta mono">
                    {v.minGuests} – {v.maxFloating} guests
                  </span>
                </button>
              ))}
            </div>

            <div className="venue-stage">
              <div className="venue-stage__visual">
                <figure className="framed-photo venue-stage__photo">
                  <img src={activeVenue.image} alt={activeVenue.name} />
                </figure>

                <div>
                  <div className="layout-pills" style={{ marginBottom: "10px" }}>
                    {[
                      ["banquet", "Banquet"],
                      ["theatre", "Nikah / Theatre"],
                      ["lounge", "Mehndi Lounge"],
                    ].map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        className={`layout-pill ${activeLayout === key ? "is-active" : ""}`}
                        onClick={() => setActiveLayout(key)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <FloorplanSvg venue={activeVenue} layout={activeLayout} />
                </div>
              </div>

              <div className="venue-stage__details">
                <p className="venue-kicker mono">{activeVenue.kicker}</p>
                <h3 className="venue-heading">{activeVenue.name}</h3>
                <p className="venue-desc">{activeVenue.description}</p>

                <dl className="spec-grid">
                  <div>
                    <dt>Seated Capacity</dt>
                    <dd>Up to {activeVenue.maxSeated} guests</dd>
                  </div>
                  <div>
                    <dt>Floating / Theatre</dt>
                    <dd>Up to {activeVenue.maxFloating} guests</dd>
                  </div>
                  <div>
                    <dt>Ceiling Truss</dt>
                    <dd>{activeVenue.ceiling}</dd>
                  </div>
                  <div>
                    <dt>Base Venue Rental</dt>
                    <dd>{formatPKR(activeVenue.baseRate)}</dd>
                  </div>
                </dl>

                <ul className="venue-amenities">
                  {activeVenue.amenities.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>

                <div className="venue-stage__actions">
                  <a
                    href="#estimator"
                    className="btn btn--primary"
                    onClick={() => setEstVenueSlug(activeVenue.slug)}
                  >
                    Estimate With This Space
                  </a>
                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={() => onOpenInquiry({ venueId: activeVenue.slug, date: availDate })}
                  >
                    Schedule Walkthrough
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 02 — Pakistani Menu Showcase (Matches Screenshot 1 Deep Forest Green Section) */}
      <section className="pak-menu-section" id="pakistani-menu">
        <div className="container pak-menu-grid">
          <div className="pak-menu-media">
            <img
              src="/assets/courtyard-lounge.jpg"
              alt="Sunlit Pakistani courtyard dining table at Global Marquee"
              className="pak-menu-photo"
            />
            <div className="taste-seal" aria-label="The Taste of Pakistan">
              <span>THE TASTE</span>
              <span>OF PAKISTAN</span>
            </div>
          </div>

          <div className="pak-menu-content">
            <h2 className="pak-menu-title">
              Authentic flavours.
              <br />
              <em>Made for sharing.</em>
            </h2>
            <p className="pak-menu-lead">
              Celebrate with the rich, familiar tastes of Pakistani cuisine, freshly prepared and
              beautifully presented for your guests.
            </p>

            <div className="pak-categories">
              {PAKISTANI_MENU_CATEGORIES.map((cat) => (
                <div key={cat.id} className="pak-cat-block">
                  <h3>{cat.title}</h3>
                  <ul className="pak-dish-list">
                    {cat.items.map((dish) => {
                      const isOpen = expandedDish === dish.name;
                      return (
                        <li key={dish.name}>
                          <button
                            type="button"
                            className="pak-dish-btn"
                            aria-expanded={isOpen}
                            onClick={() => setExpandedDish(isOpen ? null : dish.name)}
                          >
                            <span>{dish.name}</span>
                            <span className="pak-dish-plus">{isOpen ? "−" : "+"}</span>
                          </button>
                          {isOpen && <p className="pak-dish-note">{dish.note}</p>}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 03 — Live Date & Shift Availability */}
      <section className="section section--tinted" id="availability">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="section-index">03 — DATES &amp; AVAILABILITY</p>
              <h2 className="section-title">Check open shifts before you lock your invites.</h2>
            </div>
            <p className="section-aside">
              Live slot availability synced via MongoDB &amp; WebSockets across lunch, evening, and
              full-day buyouts.
            </p>
          </div>

          <div className="availability-board">
            <div className="availability-controls">
              <div className="field">
                <label htmlFor="availDate">Preferred Event Date</label>
                <input
                  id="availDate"
                  type="date"
                  value={availDate}
                  onChange={(e) => setAvailDate(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="availShift">Time Shift</label>
                <select id="availShift" value={availShift} onChange={(e) => setAvailShift(e.target.value)}>
                  <option value="evening">Evening Reception (7:00 PM – 11:30 PM)</option>
                  <option value="lunch">Daylight Lunch / Nikah (12:30 PM – 4:30 PM)</option>
                  <option value="fullday">Full-Day Private Buyout (10:00 AM – 11:30 PM)</option>
                </select>
              </div>

              <div className="field">
                <label htmlFor="availGuests">
                  Estimated Guests <strong className="mono">{availGuests}</strong>
                </label>
                <input
                  id="availGuests"
                  type="range"
                  min="80"
                  max="950"
                  step="10"
                  value={availGuests}
                  onChange={(e) => setAvailGuests(Number(e.target.value))}
                />
              </div>

              <div className="mono" style={{ paddingBottom: "10px", color: "var(--status-open)" }}>
                ● Live Sync Ready
              </div>
            </div>

            <div className="availability-results">
              {venues.map((venue) => {
                const fits = availGuests <= venue.maxFloating;
                const slot = getSlotStatus(bookings, venue.slug, availDate, availShift);
                const badgeClass =
                  slot.code === "hold"
                    ? "badge--hold"
                    : slot.code === "booked"
                    ? "badge--booked"
                    : "badge--open";

                return (
                  <article key={venue.slug} className="avail-card">
                    <div>
                      <div className="avail-card__top">
                        <h3>{venue.shortName}</h3>
                        <span className={`badge ${badgeClass}`}>{slot.label}</span>
                      </div>
                      <p className="avail-card__meta" style={{ marginTop: "8px" }}>
                        {!fits
                          ? `Exceeds max capacity (${venue.maxFloating} guests).`
                          : availGuests > venue.maxSeated
                          ? `Fits floating / theatre setup (seated max ${venue.maxSeated}).`
                          : `Comfortable seated fit (${venue.minGuests}–${venue.maxSeated} guests).`}
                      </p>
                    </div>
                    <div className="avail-card__foot">
                      <span className="mono">{formatPKR(venue.baseRate)} base</span>
                      {!fits ? (
                        <span className="mono" style={{ color: "var(--ink-subtle)" }}>
                          Too compact
                        </span>
                      ) : slot.code === "booked" ? (
                        <button
                          type="button"
                          className="btn btn--ghost btn--sm"
                          onClick={() => {
                            const next = findNextOpenDate(venue.slug, availDate, availShift);
                            setAvailDate(next);
                            onToast(`Shifted to next open date: ${next}`);
                          }}
                        >
                          Find Nearest Open
                        </button>
                      ) : (
                        <button
                          type="button"
                          className={`btn btn--sm ${slot.code === "open" ? "btn--primary" : "btn--ghost"}`}
                          onClick={() =>
                            onOpenInquiry({
                              venueId: venue.slug,
                              date: availDate,
                              shift: availShift,
                              guests: availGuests,
                              status: "hold",
                            })
                          }
                        >
                          {slot.code === "open" ? "Hold This Date" : "Join Backup Queue"}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 04 — Bespoke Proposal & Pakistani Catering Estimator */}
      {estimate && (
        <section className="section" id="estimator">
          <div className="container">
            <div className="section-head">
              <div>
                <p className="section-index">04 — BESPOKE PROPOSAL</p>
                <h2 className="section-title">Build a transparent, line-by-line event estimate.</h2>
              </div>
              <p className="section-aside">
                Select your hall, Pakistani catering package, and stage/valet options to preview a
                realistic budget sheet and hold your date.
              </p>
            </div>

            <div className="estimator-layout">
              <div className="estimator-inputs">
                <div className="config-block">
                  <div className="config-block__head">
                    <span className="mono">A. VENUE &amp; HEADCOUNT</span>
                  </div>
                  <div className="field-row">
                    <div className="field">
                      <label htmlFor="estVenue">Hall / Courtyard</label>
                      <select
                        id="estVenue"
                        value={estVenueSlug}
                        onChange={(e) => setEstVenueSlug(e.target.value)}
                      >
                        {venues.map((v) => (
                          <option key={v.slug} value={v.slug}>
                            {v.name} (up to {v.maxFloating})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="estShift">Event Slot</label>
                      <select
                        id="estShift"
                        value={estShift}
                        onChange={(e) => setEstShift(e.target.value)}
                      >
                        <option value="evening">Evening Reception</option>
                        <option value="lunch">Daylight Lunch (15% venue saving)</option>
                        <option value="fullday">Full-Day Buyout (+45% venue)</option>
                      </select>
                    </div>
                  </div>

                  <div className="field">
                    <label htmlFor="estGuests">
                      Guest Count <span className="mono">{estGuests} guests</span>
                    </label>
                    <input
                      id="estGuests"
                      type="range"
                      min="80"
                      max="950"
                      step="10"
                      value={estGuests}
                      onChange={(e) => setEstGuests(Number(e.target.value))}
                    />
                    {estGuests > estimate.venue.maxFloating && (
                      <p className="field-hint">
                        {estimate.venue.shortName} holds up to {estimate.venue.maxFloating} guests.
                        Consider Grand Courtyard Marquee.
                      </p>
                    )}
                  </div>
                </div>

                <div className="config-block">
                  <div className="config-block__head">
                    <span className="mono">B. PAKISTANI CULINARY TIER</span>
                  </div>
                  <div className="tier-cards">
                    {Object.entries(MENU_TIERS).map(([key, tier]) => (
                      <label
                        key={key}
                        className={`tier-card ${menuTier === key ? "is-selected" : ""}`}
                      >
                        <input
                          type="radio"
                          name="menuTier"
                          checked={menuTier === key}
                          onChange={() => setMenuTier(key)}
                        />
                        <div className="tier-card__top">
                          <strong>{tier.name}</strong>
                          <span className="mono">{formatPKR(tier.rate)} / head</span>
                        </div>
                        <p>{tier.desc}</p>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="config-block">
                  <div className="config-block__head">
                    <span className="mono">C. SCENOGRAPHY &amp; PRODUCTION</span>
                  </div>
                  <div className="addon-list">
                    {Object.entries(ADDONS).map(([key, addon]) => (
                      <label key={key} className="addon-item">
                        <input
                          type="checkbox"
                          checked={selectedAddons.includes(key)}
                          onChange={() => toggleAddon(key)}
                        />
                        <div>
                          <strong>{addon.label}</strong>
                          <span>{addon.desc}</span>
                        </div>
                        <span className="mono addon-price">+ {formatPKR(addon.price)}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <aside className="proposal-sheet">
                <div className="proposal-sheet__header">
                  <span className="mono">GLOBAL MARQUEE · PROPOSAL</span>
                  <span className="mono">#GM-2026</span>
                </div>

                <h3 className="proposal-sheet__title">{estimate.venue.name}</h3>
                <p className="proposal-sheet__sub">
                  {estGuests} Guests · {SHIFT_LABELS[estShift]} · {estimate.tier.name}
                </p>

                <ul className="proposal-lines">
                  <li>
                    <span>
                      {estimate.venue.shortName} ({estimate.shiftNote})
                    </span>
                    <strong className="mono">{formatPKR(estimate.venueCost)}</strong>
                  </li>
                  <li>
                    <span>
                      {estimate.tier.name} ({estGuests} × {formatPKR(estimate.tier.rate)})
                    </span>
                    <strong className="mono">{formatPKR(estimate.cateringCost)}</strong>
                  </li>
                  {estimate.addonItems.map((a) => (
                    <li key={a.key}>
                      <span>{a.label}</span>
                      <strong className="mono">{formatPKR(a.price)}</strong>
                    </li>
                  ))}
                  <li>
                    <span>Hospitality &amp; Service Coordination (10%)</span>
                    <strong className="mono">{formatPKR(estimate.serviceCharge)}</strong>
                  </li>
                </ul>

                <div className="proposal-total">
                  <div>
                    <span>Estimated Total</span>
                    <small>Incl. 10% hospitality service · Excl. provincial tax</small>
                  </div>
                  <strong className="mono">{formatPKR(estimate.grandTotal)}</strong>
                </div>

                <div className="proposal-per-guest">
                  <span>Effective Cost Per Guest</span>
                  <strong className="mono">{formatPKR(estimate.perGuest)} / guest</strong>
                </div>

                <div className="proposal-actions">
                  <button
                    type="button"
                    className="btn btn--primary btn--full"
                    onClick={() =>
                      onOpenInquiry({
                        venueId: estVenueSlug,
                        shift: estShift,
                        guests: estGuests,
                        date: availDate,
                        menuTier,
                        addons: selectedAddons,
                        grandTotal: estimate.grandTotal,
                        estimateSummary: estimate.summaryText,
                        status: "hold",
                      })
                    }
                  >
                    Request This Proposal &amp; Hold Date
                  </button>
                  <button
                    type="button"
                    className="btn btn--ghost btn--full"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(estimate.summaryText);
                      } catch {}
                      onToast("Estimate summary copied to clipboard.");
                    }}
                  >
                    Copy Summary to Clipboard
                  </button>
                </div>
              </aside>
            </div>
          </div>
        </section>
      )}

    </>
  );
}
