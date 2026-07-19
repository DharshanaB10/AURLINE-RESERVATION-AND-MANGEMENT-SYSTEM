// ============================================================================
// carbonFootprint.js
// Aggregates a user's estimated flight emissions (reusing the same
// distance/CO2 model as EcoBadge, see tripTools.js) and tracks "offset"
// pledges. Offsets are symbolic (no real payment/backend), stored the same
// way redemptions/price-alerts are — localStorage, namespaced per user.
// ============================================================================

import { estimateDistanceKm, estimateCO2Kg } from "./tripTools";

const OFFSET_PREFIX = "skybook_offsets_";

// A short/medium haul car trip emits roughly 0.12kg CO2 per km (average
// petrol car, 1 passenger) — used purely as a relatable comparison.
const CAR_KG_PER_KM = 0.12;
// A mature tree absorbs roughly 21kg of CO2 per year.
const TREE_KG_PER_YEAR = 21;

export const FOOTPRINT_TIERS = [
  { key: "Rising Flyer", max: 250, color: "#0f9b8e" },
  { key: "Frequent Flyer", max: 750, color: "#1c6dd0" },
  { key: "Jetsetter", max: 1500, color: "#7c5cff" },
  { key: "Sky Veteran", max: Infinity, color: "#d9820b" },
];

export function tierForFootprint(totalCo2) {
  return FOOTPRINT_TIERS.find((t) => totalCo2 <= t.max) || FOOTPRINT_TIERS[FOOTPRINT_TIERS.length - 1];
}

/** Builds a per-trip + aggregate emissions summary from a list of bookings. */
export function computeFootprint(bookings) {
  const trips = bookings
    .filter((b) => b.bookingStatus !== "Cancelled")
    .map((b) => {
      const distanceKm = estimateDistanceKm(b.source, b.destination, b.duration);
      const co2Kg = estimateCO2Kg(distanceKm);
      return {
        bookingId: b.bookingId,
        flightNumber: b.flightNumber,
        source: b.source,
        destination: b.destination,
        travelDate: b.travelDate,
        distanceKm,
        co2Kg,
      };
    });

  const totalCo2 = trips.reduce((sum, t) => sum + t.co2Kg, 0);
  const totalDistance = trips.reduce((sum, t) => sum + t.distanceKm, 0);
  const carEquivalentKm = Math.round(totalCo2 / CAR_KG_PER_KM);
  const treesToOffset = Math.max(1, Math.ceil(totalCo2 / TREE_KG_PER_YEAR));

  return {
    trips,
    totalCo2,
    totalDistance,
    carEquivalentKm,
    treesToOffset,
    tier: tierForFootprint(totalCo2),
  };
}

function storageKey(userId) {
  return `${OFFSET_PREFIX}${userId || "guest"}`;
}

export function readOffsets(userId) {
  try {
    const raw = localStorage.getItem(storageKey(userId));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function pledgeOffset(userId, { amount, kg }) {
  const list = readOffsets(userId);
  const entry = {
    id: `off_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    amount,
    kgOffset: kg,
    pledgedAt: new Date().toISOString(),
    certificateId: `ECO-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
  };
  const next = [entry, ...list];
  localStorage.setItem(storageKey(userId), JSON.stringify(next));
  return entry;
}

export function totalOffsetKg(userId) {
  return readOffsets(userId).reduce((sum, o) => sum + Number(o.kgOffset || 0), 0);
}
