// ============================================================================
// liveTracking.js
// Powers the "Live Flight Map". There's no ADS-B / real-time position feed on
// the backend yet (see BACKEND_CHANGES_NEEDED.md), so positions are derived
// two ways:
//   1. City -> lat/lng comes from a small real-world lookup table (so the
//      map layout is geographically sensible for the cities SkyBook actually
//      flies), with a deterministic fallback for anything not in the table.
//   2. Each flight's progress along its route is a smooth, continuously
//      looping simulation seeded from the flight's own id, so the board
//      always feels "live" instead of frozen on whatever date the mock data
//      happens to use. It cycles through Boarding -> En Route -> Landed on a
//      short loop purely for demo purposes.
// ============================================================================

// A compact real-world lat/lng table covering the cities most likely to show
// up in SkyBook's flight data (major Indian metros + common international
// hubs). Unknown cities fall back to a deterministic pseudo-position so the
// map never breaks, they just won't be geographically precise.
export const CITY_COORDS = {
  "delhi": [28.6139, 77.209],
  "new delhi": [28.6139, 77.209],
  "mumbai": [19.076, 72.8777],
  "bombay": [19.076, 72.8777],
  "bengaluru": [12.9716, 77.5946],
  "bangalore": [12.9716, 77.5946],
  "hyderabad": [17.385, 78.4867],
  "chennai": [13.0827, 80.2707],
  "madras": [13.0827, 80.2707],
  "kolkata": [22.5726, 88.3639],
  "calcutta": [22.5726, 88.3639],
  "pune": [18.5204, 73.8567],
  "ahmedabad": [23.0225, 72.5714],
  "jaipur": [26.9124, 75.7873],
  "goa": [15.2993, 74.124],
  "kochi": [9.9312, 76.2673],
  "cochin": [9.9312, 76.2673],
  "lucknow": [26.8467, 80.9462],
  "chandigarh": [30.7333, 76.7794],
  "indore": [22.7196, 75.8577],
  "nagpur": [21.1458, 79.0882],
  "surat": [21.1702, 72.8311],
  "guwahati": [26.1445, 91.7362],
  "bhopal": [23.2599, 77.4126],
  "coimbatore": [11.0168, 76.9558],
  "visakhapatnam": [17.6868, 83.2185],
  "amritsar": [31.634, 74.8723],
  "varanasi": [25.3176, 82.9739],
  "srinagar": [34.0837, 74.7973],
  "patna": [25.5941, 85.1376],
  "thiruvananthapuram": [8.5241, 76.9366],
  "dubai": [25.2048, 55.2708],
  "abu dhabi": [24.4539, 54.3773],
  "singapore": [1.3521, 103.8198],
  "london": [51.5072, -0.1276],
  "new york": [40.7128, -74.006],
  "san francisco": [37.7749, -122.4194],
  "los angeles": [34.0522, -118.2437],
  "paris": [48.8566, 2.3522],
  "frankfurt": [50.1109, 8.6821],
  "amsterdam": [52.3676, 4.9041],
  "bangkok": [13.7563, 100.5018],
  "kuala lumpur": [3.139, 101.6869],
  "hong kong": [22.3193, 114.1694],
  "tokyo": [35.6762, 139.6503],
  "sydney": [-33.8688, 151.2093],
  "toronto": [43.6532, -79.3832],
  "doha": [25.2854, 51.531],
  "muscat": [23.588, 58.3829],
  "colombo": [6.9271, 79.8612],
  "kathmandu": [27.7172, 85.324],
  "male": [4.1755, 73.5093],
};

/** Stable 32-bit hash for deterministic fallbacks. */
function hashString(str) {
  const s = String(str || "").toLowerCase().trim();
  let hash = 0;
  for (let i = 0; i < s.length; i++) {
    hash = (hash << 5) - hash + s.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

/** Returns [lat, lng] for a city — real value if known, deterministic guess otherwise. */
function coordsForCity(city) {
  const key = String(city || "").toLowerCase().trim();
  if (CITY_COORDS[key]) return CITY_COORDS[key];
  const h = hashString(key);
  // Spread unknown cities across a broad but plausible band rather than the
  // whole globe, so they don't land in the middle of an ocean.
  const lat = 5 + (h % 6000) / 100; // 5 .. 65
  const lng = -20 + ((h >> 3) % 16000) / 100; // -20 .. 140
  return [lat, lng];
}

/** Equirectangular projection of [lat,lng] into the SVG canvas. */
export function projectCity(city, width, height, marginX = 14, marginY = 14) {
  const [lat, lng] = coordsForCity(city);
  const x = marginX + ((lng + 180) / 360) * (width - marginX * 2);
  const y = marginY + ((90 - lat) / 180) * (height - marginY * 2);
  return { x, y };
}

const PHASE = {
  BOARDING: "boarding",
  ENROUTE: "enroute",
  LANDED: "landed",
  SCHEDULED: "scheduled",
};

export const PHASE_LABEL = {
  [PHASE.BOARDING]: "Boarding",
  [PHASE.ENROUTE]: "En Route",
  [PHASE.LANDED]: "Landed",
  [PHASE.SCHEDULED]: "Scheduled",
};

/**
 * Simulates where a flight is right now along a short, continuously
 * repeating cycle (purely a demo animation — see file header). Same
 * flightId always produces the same phase pattern, just offset in time, so
 * the board looks consistent between renders while still feeling alive.
 */
export function simulateFlightState(flight, nowMs) {
  const seed = hashString(flight.flightId ?? flight.flightNumber);
  const cycleSec = 50 + (seed % 40); // 50-89s full gate-to-gate loop
  const boardSec = Math.max(4, Math.round(cycleSec * 0.12));
  const flySec = Math.max(10, Math.round(cycleSec * 0.68));
  const groundSec = cycleSec - boardSec - flySec;

  const offset = seed % cycleSec;
  const t = (((nowMs / 1000) + offset) % cycleSec + cycleSec) % cycleSec;

  if (t < boardSec) {
    return { phase: PHASE.BOARDING, progress: 0, cycleSec, tRemaining: boardSec - t };
  }
  if (t < boardSec + flySec) {
    const progress = (t - boardSec) / flySec;
    return { phase: PHASE.ENROUTE, progress, cycleSec, tRemaining: boardSec + flySec - t };
  }
  return {
    phase: PHASE.LANDED,
    progress: 1,
    cycleSec,
    tRemaining: cycleSec - t,
    groundSec,
  };
}

/** Point + heading (degrees) along the quadratic curve used to draw a route. */
export function pointOnRoute(p0, p1, progress) {
  const dx = p1.x - p0.x;
  const dy = p1.y - p0.y;
  const dist = Math.hypot(dx, dy) || 1;
  // Curve bows "up" (toward smaller y) — same convention as RouteMap.
  const bow = Math.min(70, dist * 0.22);
  const mx = (p0.x + p1.x) / 2;
  const my = (p0.y + p1.y) / 2 - bow;
  const control = { x: mx, y: my };

  const t = Math.min(1, Math.max(0, progress));
  const x = (1 - t) * (1 - t) * p0.x + 2 * (1 - t) * t * control.x + t * t * p1.x;
  const y = (1 - t) * (1 - t) * p0.y + 2 * (1 - t) * t * control.y + t * t * p1.y;

  // Tangent for heading.
  const tx = 2 * (1 - t) * (control.x - p0.x) + 2 * t * (p1.x - control.x);
  const ty = 2 * (1 - t) * (control.y - p0.y) + 2 * t * (p1.y - control.y);
  const heading = (Math.atan2(ty, tx) * 180) / Math.PI;

  return { x, y, heading, control };
}

export function formatClock(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}
