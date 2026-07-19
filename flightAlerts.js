// ============================================================================
// flightAlerts.js
// Lets the AI Assistant "subscribe" a user to delay / gate-change alerts for
// a specific flight. There's no push-notification backend yet, so this is a
// client-side, localStorage-backed watchlist (same pattern as the Price
// Alerts and Email Notifications features already in the app) — subscribing
// immediately checks the flight's current derived status/gate and will
// re-check whenever the assistant is asked again.
// ============================================================================
const KEY = "skybook_flight_alerts";

function keyFor(userId) {
  return userId ? `${KEY}_${userId}` : KEY;
}

export function getFlightAlerts(userId) {
  try {
    return JSON.parse(localStorage.getItem(keyFor(userId))) || [];
  } catch {
    return [];
  }
}

export function subscribeFlightAlert(userId, flightNumber, { gate, status } = {}) {
  const list = getFlightAlerts(userId).filter((a) => a.flightNumber !== flightNumber);
  const entry = {
    flightNumber,
    subscribedAt: new Date().toISOString(),
    lastGate: gate || null,
    lastStatus: status || null,
  };
  const next = [entry, ...list].slice(0, 20);
  localStorage.setItem(keyFor(userId), JSON.stringify(next));
  return entry;
}

export function isSubscribed(userId, flightNumber) {
  return getFlightAlerts(userId).some((a) => a.flightNumber === flightNumber);
}

export function unsubscribeFlightAlert(userId, flightNumber) {
  const next = getFlightAlerts(userId).filter((a) => a.flightNumber !== flightNumber);
  localStorage.setItem(keyFor(userId), JSON.stringify(next));
  return next;
}
