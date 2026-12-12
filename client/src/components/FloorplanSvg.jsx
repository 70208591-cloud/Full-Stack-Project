import React from "react";

const LAYOUT_LABELS = {
  banquet: "Banquet Rounds",
  theatre: "Nikah / Theatre",
  lounge: "Mehndi Lounge",
};

export default function FloorplanSvg({ venue, layout }) {
  if (!venue) return null;
  const stroke = "#2d4033";
  const subtle = "#99693b";

  const cap =
    layout === "banquet"
      ? Math.round(venue.maxSeated * 0.92)
      : layout === "theatre"
      ? venue.maxFloating
      : Math.round(venue.maxSeated * 0.78);

  const cols = venue.slug === "grand-courtyard" ? 5 : venue.slug === "royal-pavilion" ? 4 : 3;
  const rows = venue.slug === "heritage-lawn" ? 2 : 3;

  return (
    <div className="floorplan-box">
      <div className="floorplan-box__head">
        <div>
          <span className="mono floorplan-box__tag">ARCHITECTURAL LAYOUT</span>
          <h3>
            {LAYOUT_LABELS[layout]} · {cap} Guests
          </h3>
        </div>
      </div>

      <div className="floorplan-svg-wrap">
        <svg viewBox="0 0 460 190" role="img" aria-label={`${venue.shortName} ${LAYOUT_LABELS[layout]} floor plan`}>
          <rect x="28" y="8" width="404" height="174" rx="6" fill="none" stroke={stroke} strokeWidth="1.4" />

          {layout === "banquet" && (
            <>
              <rect
                x="175"
                y="12"
                width="110"
                height="18"
                rx="3"
                fill={subtle}
                fillOpacity="0.18"
                stroke={subtle}
                strokeWidth="1.1"
              />
              <text x="230" y="24" textAnchor="middle" fontSize="8.5" fill={subtle} fontFamily="JetBrains Mono, monospace">
                HEAD STAGE
              </text>
              {Array.from({ length: rows }).map((_, r) =>
                Array.from({ length: cols }).map((__, c) => {
                  const cx = 86 + c * ((420 - 110) / Math.max(cols - 1, 1));
                  const cy = 62 + r * 44;
                  return (
                    <g key={`${r}-${c}`}>
                      <circle cx={cx} cy={cy} r="12" fill="#e2e9e4" stroke={stroke} strokeWidth="1.2" />
                      <circle cx={cx} cy={cy} r="2.2" fill={subtle} />
                    </g>
                  );
                })
              )}
            </>
          )}

          {layout === "theatre" && (
            <>
              <rect
                x="168"
                y="12"
                width="124"
                height="18"
                rx="3"
                fill={subtle}
                fillOpacity="0.18"
                stroke={subtle}
                strokeWidth="1.1"
              />
              <text x="230" y="24" textAnchor="middle" fontSize="8.5" fill={subtle} fontFamily="JetBrains Mono, monospace">
                NIKAH / DAIS
              </text>
              <line x1="230" y1="38" x2="230" y2="174" stroke={subtle} strokeDasharray="4 3" strokeWidth="1.2" />
              {[0, 1, 2, 3, 4].map((r) => {
                const y = 52 + r * 24;
                return (
                  <g key={r}>
                    <rect x="65" y={y} width="135" height="9" rx="2" fill="#e2e9e4" stroke={stroke} strokeWidth="1" />
                    <rect x="260" y={y} width="135" height="9" rx="2" fill="#e2e9e4" stroke={stroke} strokeWidth="1" />
                  </g>
                );
              })}
            </>
          )}

          {layout === "lounge" && (
            <>
              <rect
                x="170"
                y="14"
                width="120"
                height="18"
                rx="3"
                fill={subtle}
                fillOpacity="0.2"
                stroke={subtle}
                strokeWidth="1.1"
              />
              <text x="230" y="26" textAnchor="middle" fontSize="8.5" fill={subtle} fontFamily="JetBrains Mono, monospace">
                SEATING TAKHT
              </text>
              <rect
                x="155"
                y="54"
                width="150"
                height="86"
                rx="6"
                fill={subtle}
                fillOpacity="0.12"
                stroke={subtle}
                strokeDasharray="4 3"
                strokeWidth="1.2"
              />
              <text x="230" y="100" textAnchor="middle" fontSize="9" fill={subtle} fontFamily="JetBrains Mono, monospace">
                CENTRAL COURT / QAWWALI
              </text>
              <rect x="64" y="48" width="22" height="96" rx="4" fill="#e2e9e4" stroke={stroke} strokeWidth="1.1" />
              <rect x="374" y="48" width="22" height="96" rx="4" fill="#e2e9e4" stroke={stroke} strokeWidth="1.1" />
              <rect x="135" y="152" width="190" height="18" rx="4" fill="#e2e9e4" stroke={stroke} strokeWidth="1.1" />
            </>
          )}

          <text x="38" y="176" fontSize="8" fill="#6f6a60" fontFamily="JetBrains Mono, monospace">
            GUEST ENTRY ↓
          </text>
          <text x="348" y="176" fontSize="8" fill="#6f6a60" fontFamily="JetBrains Mono, monospace">
            SERVICE PANTRY →
          </text>
        </svg>
      </div>
    </div>
  );
}
