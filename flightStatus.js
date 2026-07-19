// Deterministic "live" status derived from the flight's scheduled time, so
// the board (and the AI assistant) feel alive on every check without
// needing a real-time feed from the backend. Shared so the status shown
// in the AI Assistant always matches the Flight Status board.
export function deriveStatus(flight) {
  const now = new Date();
  const dep = flight.departureTime ? new Date(flight.departureTime) : null;
  if (!dep) return { label: "Scheduled", tone: "scheduled" };

  const diffMin = (dep.getTime() - now.getTime()) / 60000;
  const seed = Number(flight.flightId) || 0;

  if ((flight.availableSeats ?? 1) <= 0 && seed % 11 === 0) {
    return { label: "Cancelled", tone: "cancelled" };
  }
  if (diffMin < -180) return { label: "Landed", tone: "landed" };
  if (diffMin < 0) return { label: "Departed", tone: "departed" };
  if (diffMin < 30) return { label: "Boarding", tone: "boarding" };
  if (seed % 7 === 0) return { label: "Delayed", tone: "delayed" };
  return { label: "On Time", tone: "ontime" };
}

// Deterministic mock gate/terminal, since the backend has no gate data yet.
// Purely cosmetic — regenerated the same way every time for the same flight.
export function deriveGate(flight) {
  const seed = Number(flight.flightId) || 0;
  const terminal = (seed % 3) + 1;
  const gate = 10 + (seed % 40);
  return `T${terminal} · Gate ${gate}`;
}

// Deterministic mock baggage allowance, since the backend has no baggage
// endpoint yet. Tiered off the fare price as a rough proxy for cabin class.
export function deriveBaggageAllowance(flight) {
  const price = Number(flight?.price) || 0;
  if (price >= 15000) {
    return { tier: "Business/Premium", cabin: "1 cabin bag up to 10kg", checked: "2 checked bags up to 32kg each" };
  }
  if (price >= 7000) {
    return { tier: "Economy Plus", cabin: "1 cabin bag up to 8kg", checked: "1 checked bag up to 25kg" };
  }
  return { tier: "Economy", cabin: "1 cabin bag up to 7kg", checked: "1 checked bag up to 15kg" };
}
