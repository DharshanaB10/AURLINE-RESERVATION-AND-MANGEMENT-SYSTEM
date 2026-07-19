// ============================================================================
// airportGuide.js
// Powers the AI Assistant's airport-side features: terminal facility guides,
// walking directions from entrance to gate, a boarding countdown, and a
// best-effort local time at the destination. None of this comes from a real
// airport-ops or timezone API (the backend has none), so everything here is
// clearly-labelled, deterministic, and derived from data already in the app
// (flight time + the CITY_COORDS table used by the Live Flight Map).
// ============================================================================
import { CITY_COORDS } from "./liveTracking";

// Generic terminal facility guide. Real airports vary, so this is presented
// as a general orientation guide rather than a claim about a specific
// airport's exact layout.
export const TERMINAL_FACILITIES = {
  1: {
    label: "Terminal 1",
    checkIn: "Check-in counters A–H, rows near the main entrance",
    security: "Security checkpoints near counters D and F",
    lounges: "Domestic lounge past security, near Gate 12",
    food: "Food court on the mezzanine level, above check-in",
    gates: "Gates 1–20",
  },
  2: {
    label: "Terminal 2",
    checkIn: "Check-in counters J–R, near the north entrance",
    security: "Security checkpoints near counters L and N",
    lounges: "Premium lounge past security, near Gate 34",
    food: "Food court and cafés along the central concourse",
    gates: "Gates 21–40",
  },
  3: {
    label: "Terminal 3",
    checkIn: "Check-in counters S–Z, near the south entrance",
    security: "Security checkpoints near counters U and W",
    lounges: "International lounge past security, near Gate 55",
    food: "Food court near the duty-free zone",
    gates: "Gates 41–60",
  },
};

export function describeTerminal(terminalNumber) {
  return TERMINAL_FACILITIES[terminalNumber] || TERMINAL_FACILITIES[1];
}

/** Parses "T2" / "Terminal 2" / "terminal2" out of free text. */
export function parseTerminalNumber(text) {
  const m = String(text || "").match(/\bt(?:erminal)?\s?-?\s?(\d)\b/i);
  if (m) return Number(m[1]);
  return null;
}

/** Generic, step-by-step walking directions from curb to gate. */
export function navigationSteps(terminalNumber, gateLabel) {
  const t = describeTerminal(terminalNumber);
  return [
    `Enter ${t.label} and head to ${t.checkIn} if you still need to check in.`,
    `Proceed to ${t.security}. Keep your boarding pass and ID handy.`,
    `Past security, ${t.food.toLowerCase()} — grab a bite if you have time.`,
    `Follow signage toward ${t.gates}; look for the digital board confirming your gate.`,
    gateLabel ? `Head to ${gateLabel} — boarding usually starts 30–45 minutes before departure.` : "Check the departure board for your exact gate as boarding approaches.",
  ];
}

/** Longitude → rough UTC offset (15° per hour), for a "local time" estimate. */
function coordsForCity(city) {
  const key = String(city || "").toLowerCase().trim();
  return CITY_COORDS[key] || null;
}

/**
 * Best-effort local time at a destination city. Uses real coordinates when
 * the city is in the shared CITY_COORDS table and derives an approximate UTC
 * offset from longitude (15° of longitude ≈ 1 hour) — not each region's
 * actual legal timezone/DST rules, so this is clearly labelled as an
 * estimate rather than an authoritative time.
 */
export function estimateLocalTime(city) {
  const coords = coordsForCity(city);
  if (!coords) return null;
  const [, lng] = coords;
  const offsetHours = Math.round(lng / 15);
  const now = new Date();
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
  const local = new Date(utcMs + offsetHours * 3600000);
  return {
    time: local.toLocaleString([], { hour: "2-digit", minute: "2-digit" }),
    date: local.toLocaleDateString([], { month: "short", day: "numeric" }),
    offsetHours,
  };
}
