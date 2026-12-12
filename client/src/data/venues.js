export const INITIAL_VENUES = [
  {
    slug: "grand-courtyard",
    name: "Grand Courtyard Marquee",
    shortName: "Grand Courtyard",
    kicker: "110 FT × 180 FT · DRAPED LINEN & STONE COURTYARD",
    description:
      "Our flagship clear-span marquee framed by stone arches, draped ivory canopies, and mature courtyard trees. Tailored for Valima receptions, Nikahs, and grand evening celebrations.",
    image: "/assets/hero-marquee.jpg",
    maxSeated: 720,
    maxFloating: 950,
    minGuests: 280,
    ceiling: "24 ft clear height",
    baseRate: 485000,
    amenities: [
      "Ivory acoustic ceiling drapery",
      "Private bridal & groom suites",
      "Dual 250kVA silent power backup",
      "Dedicated Pakistani live kitchen",
      "Retractable garden glass doors",
      "420-car valet arrival forecourt",
    ],
  },
  {
    slug: "royal-pavilion",
    name: "Royal Timber Pavilion",
    shortName: "Royal Pavilion",
    kicker: "82 FT × 125 FT · VAULTED TIMBER & BRONZE",
    description:
      "Framed with warm acoustic timber trusses and arched glazing, the Royal Pavilion offers refined indoor hospitality for formal sit-down weddings and leadership galas.",
    image: "/assets/grand-pavilion.jpg",
    maxSeated: 380,
    maxFloating: 450,
    minGuests: 150,
    ceiling: "20 ft vaulted span",
    baseRate: 340000,
    amenities: [
      "Warm bronze chandeliers",
      "Concealed AV & stage cabling",
      "Climate-controlled pre-function foyer",
      "Private family tea lounge",
      "Wheelchair-accessible stone ramp",
      "Dedicated service pantry",
    ],
  },
  {
    slug: "heritage-lawn",
    name: "Heritage Olive Courtyard",
    shortName: "Heritage Courtyard",
    kicker: "60 FT × 85 FT · OPEN-AIR TERRACOTTA & LANTERNS",
    description:
      "An intimate sunlit courtyard with terracotta planters, olive trees, woven cane seating, and brass lanterns — crafted for Mehndis, dholkis, daytime Nikahs, and Qawwali nights.",
    image: "/assets/courtyard-lounge.jpg",
    maxSeated: 180,
    maxFloating: 220,
    minGuests: 70,
    ceiling: "Open sky + optional canopy",
    baseRate: 215000,
    amenities: [
      "Hand-thrown terracotta planters",
      "Rain-ready tensile sail option",
      "Built-in acoustic stage plinth",
      "Outdoor brass lantern grid",
      "Live chaat & chai kiosk bay",
      "Private orchard portrait walk",
    ],
  },
];

export const PAKISTANI_MENU_CATEGORIES = [
  {
    id: "starters",
    title: "Pakistani Starters",
    items: [
      {
        name: "Chicken Malai Boti",
        note: "Cream-marinated boneless cubes grilled gently over glowing charcoal with green chutney.",
      },
      {
        name: "Seekh Kebab",
        note: "Hand-minced spiced skewers seared fresh on live sigri grates and brushed with desi ghee.",
      },
      {
        name: "Reshmi Kebab",
        note: "Silky cashew-and-herb chicken kebabs finished with aromatic saffron steam.",
      },
      {
        name: "Crispy Fish",
        note: "Lahori ajwain-spiced river sole fillets fried golden to order with tamarind dip.",
      },
    ],
  },
  {
    id: "mains",
    title: "Traditional Main Course",
    items: [
      {
        name: "Chicken / Beef Biryani",
        note: "Aged basmati layered with caramelized shallots, saffron milk, and whole garam masala.",
      },
      {
        name: "Mutton Qorma",
        note: "Slow-braised royal deg qorma enriched with toasted almonds and kewra essence.",
      },
      {
        name: "Chicken Karahi",
        note: "Wok-tossed vine tomatoes, crushed coriander, ginger juliennes, and fresh green chillies.",
      },
      {
        name: "Mutton Kunna",
        note: "Chiniot-style slow-simmered shank stew finished in earthen clay pots with black cumin.",
      },
    ],
  },
  {
    id: "bbq",
    title: "BBQ & Live Stations",
    items: [
      {
        name: "Chicken Tikka",
        note: "Classic smoky quarters basted with spiced butter and served off the coal pit.",
      },
      {
        name: "Beef Seekh Kebab",
        note: "Char-grilled prime beef skewers paired with mint raita and onion laccha.",
      },
      {
        name: "Live Tandoor",
        note: "Hot rogni naan, garlic naan, and tandoori roti pulled straight from clay ovens.",
      },
      {
        name: "Chaat & Gol Gappey",
        note: "Interactive street-style pani puri, dahi bhalla, and papri chaat bar for arrival hours.",
      },
    ],
  },
  {
    id: "desserts",
    title: "Desserts & Beverages",
    items: [
      {
        name: "Gulab Jamun",
        note: "Warm khoya dumplings steeped in cardamom and rose-petal syrup.",
      },
      {
        name: "Shahi Tukray",
        note: "Saffron rabri over crisp ghee-toasted brioche garnished with pistachio slivers.",
      },
      {
        name: "Kheer & Kulfi",
        note: "Slow-reduced earthen-pot rice kheer alongside hand-churned pista malai kulfi.",
      },
      {
        name: "Kashmiri Chai & Drinks",
        note: "Velvety pink noon chai topped with crushed almonds, plus fresh mint lemonades.",
      },
    ],
  },
];

export const MENU_TIERS = {
  dastarkhwan: {
    name: "Classic Pakistani Dastarkhwan",
    rate: 3200,
    desc: "2 Pakistani Starters, Mutton Qorma or Chicken Karahi, Biryani, Live Tandoor, Gulab Jamun & Kashmiri Chai.",
  },
  mughlai: {
    name: "Royal Mughlai & Live BBQ",
    rate: 4450,
    desc: "Chaat & Gol Gappey welcome bar, 4 Starters, Live BBQ Station, Mutton Kunna, Biryani, Shahi Tukray & Kulfi.",
  },
  continental: {
    name: "Signature Grand Banquet",
    rate: 5300,
    desc: "Full Pakistani Dastarkhwan + Live Grazing & Carving Stations, Crispy Fish, Artisan Desserts & Espresso Bar.",
  },
};

export const ADDONS = {
  florals: {
    label: "Botanical Stage & Floral Styling",
    desc: "Fresh marigold & ivory rose arrangements, brass candlesticks, custom table menus",
    price: 165000,
  },
  acoustic: {
    label: "Acoustic Sound & Warm Ambient Lighting",
    desc: "2700K chandelier dimming, wireless mics, balanced Qawwali & speech audio",
    price: 85000,
  },
  valet: {
    label: "Uniformed Valet & Gate Concierge (12 Staff)",
    desc: "VIP arrival lane, umbrella escorts, radio-coordinated guest parking",
    price: 55000,
  },
  bridal: {
    label: "Private Bridal Suite & Family Tea Lounge",
    desc: "4-hour early access, Kashmiri chai & espresso service, full-length portrait mirrors",
    price: 45000,
  },
};

export const SHIFT_LABELS = {
  evening: "Evening Reception",
  lunch: "Daylight Lunch",
  fullday: "Full-Day Buyout",
};

export function formatPKR(amount) {
  return "PKR " + Math.round(amount || 0).toLocaleString("en-PK");
}
