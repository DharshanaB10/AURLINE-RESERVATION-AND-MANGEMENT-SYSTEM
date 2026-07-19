// ============================================================================
// tripTools.js
// Small, dependency-free helpers that power the new "out of the box" features:
//   - flight duration parsing
//   - deterministic distance / CO2 estimation (no geo data on the backend yet,
//     so we derive a stable pseudo-distance from the route + duration — this
//     keeps numbers consistent for the same route every time, without needing
//     a schema change)
//   - price-alert storage (client-side only, localStorage)
// ============================================================================

/** Parses strings like "2h 30m", "150", "2:30" into total minutes. */
export function parseDurationToMinutes(duration) {
  if (!duration) return 120;
  if (typeof duration === "number") return duration;
  const str = String(duration).trim();

  const hm = str.match(/(\d+)\s*h(?:ours?)?\s*(\d+)?\s*m?/i);
  if (hm) return Number(hm[1]) * 60 + Number(hm[2] || 0);

  const colon = str.match(/^(\d+):(\d+)$/);
  if (colon) return Number(colon[1]) * 60 + Number(colon[2]);

  const justMinutes = str.match(/^(\d+)\s*m(?:ins?)?$/i);
  if (justMinutes) return Number(justMinutes[1]);

  const num = Number(str);
  if (!Number.isNaN(num)) return num;

  return 120;
}

/** Stable hash so the same route always produces the same "distance". */
function hashRoute(a, b) {
  const str = `${a || ""}-${b || ""}`.toLowerCase();
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

/**
 * Estimates distance (km) for a route. Blends flight duration (assumed
 * ~750km/h cruise speed) with a deterministic route hash so short/long haul
 * routes still feel proportionate, while identical routes always match.
 */
export function estimateDistanceKm(source, destination, duration) {
  const minutes = parseDurationToMinutes(duration);
  const speedBased = Math.round((minutes / 60) * 750);
  const hashJitter = hashRoute(source, destination) % 250;
  return Math.max(150, speedBased + hashJitter - 125);
}

/**
 * Rough CO2-per-passenger estimate (kg), using a simplified 90g CO2/km/passenger
 * economy-class average, +12% for the takeoff/landing overhead on short hops.
 */
export function estimateCO2Kg(distanceKm) {
  const base = distanceKm * 0.09;
  const shortHopPenalty = distanceKm < 800 ? 1.12 : 1;
  return Math.round(base * shortHopPenalty);
}

export function ecoScore(distanceKm, co2Kg) {
  const perKm = co2Kg / Math.max(distanceKm, 1);
  if (perKm < 0.085) return { label: "Great", tier: "great" };
  if (perKm < 0.1) return { label: "Good", tier: "good" };
  return { label: "Average", tier: "average" };
}

// ---------------------------------------------------------------------------
// Price Alerts (localStorage — no backend endpoint required)
// ---------------------------------------------------------------------------
const ALERTS_KEY = "skybook_price_alerts";

export function getPriceAlerts() {
  try {
    return JSON.parse(localStorage.getItem(ALERTS_KEY)) || [];
  } catch {
    return [];
  }
}

export function savePriceAlerts(alerts) {
  localStorage.setItem(ALERTS_KEY, JSON.stringify(alerts));
}

export function addPriceAlert(alert) {
  const alerts = getPriceAlerts();
  const withId = {
    id: `alert_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
    ...alert,
  };
  const next = [withId, ...alerts];
  savePriceAlerts(next);
  return next;
}

export function removePriceAlert(id) {
  const next = getPriceAlerts().filter((a) => a.id !== id);
  savePriceAlerts(next);
  return next;
}

// Deterministic "current price movement" simulation so the same flight+day
// always shows the same trend in a given browser session (feels alive
// without needing a live pricing feed on the backend).
export function simulatePriceTrend(flightId, basePrice) {
  const seed = (Number(flightId) || 0) * 37 + new Date().getDate();
  const pct = ((seed % 21) - 10) / 100; // -10% .. +10%
  const current = Math.round(basePrice * (1 + pct));
  return { current, pct: Math.round(pct * 100), dropped: pct < 0 };
}
