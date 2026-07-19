// ============================================================================
// splitPay.js
// Client-side "Group Booking Split-Pay" storage. There's no backend endpoint
// for this yet (see BACKEND_CHANGES_NEEDED.md pattern used elsewhere in this
// app), so a split is stored as a browser-local snapshot keyed by bookingId.
//
// IMPORTANT DEMO LIMITATION: because this is localStorage, a split link only
// resolves correctly in the *same browser* it was created in (e.g. two tabs
// on your own laptop) — it won't sync across a friend's real device. That's
// fine for demoing the flow end-to-end; a real deployment would move this
// map server-side (POST /Bookings/{id}/split, etc.) and email/SMS the link.
// ============================================================================

const KEY = "skybook_splits";

function readAll() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
}

function writeAll(map) {
  localStorage.setItem(KEY, JSON.stringify(map));
}

export function getSplit(bookingId) {
  const all = readAll();
  return all[bookingId] || null;
}

/**
 * Creates a split for a booking.
 * @param {string|number} bookingId
 * @param {object} snapshot - { flightNumber, source, destination, travelDate, currency }
 * @param {Array<{name:string, contact:string, amount:number}>} friends - everyone EXCEPT the organizer
 * @param {number} yourShare - the organizer's own portion (already paid at booking time)
 */
export function createSplit(bookingId, snapshot, friends, yourShare) {
  const all = readAll();
  const participants = friends.map((f, idx) => ({
    id: `p_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
    name: f.name,
    contact: f.contact,
    amount: Number(f.amount) || 0,
    paid: false,
  }));

  const split = {
    bookingId,
    snapshot,
    yourShare: Number(yourShare) || 0,
    participants,
    createdAt: new Date().toISOString(),
  };

  all[bookingId] = split;
  writeAll(all);
  return split;
}

export function deleteSplit(bookingId) {
  const all = readAll();
  delete all[bookingId];
  writeAll(all);
}

export function markParticipantPaid(bookingId, participantId, paid = true) {
  const all = readAll();
  const split = all[bookingId];
  if (!split) return null;
  split.participants = split.participants.map((p) =>
    p.id === participantId ? { ...p, paid, paidAt: paid ? new Date().toISOString() : null } : p
  );
  all[bookingId] = split;
  writeAll(all);
  return split;
}

export function splitProgress(split) {
  if (!split) return { collected: 0, total: 0, paidCount: 0, totalCount: 0 };
  const total = split.participants.reduce((sum, p) => sum + p.amount, 0);
  const collected = split.participants
    .filter((p) => p.paid)
    .reduce((sum, p) => sum + p.amount, 0);
  return {
    collected,
    total,
    paidCount: split.participants.filter((p) => p.paid).length,
    totalCount: split.participants.length,
  };
}

export function buildSplitLink(bookingId, participantId) {
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  return `${origin}/split/${bookingId}/${participantId}`;
}

export function buildShareMessage(split, participant) {
  const link = buildSplitLink(split.bookingId, participant.id);
  const route = split.snapshot?.source && split.snapshot?.destination
    ? `${split.snapshot.source} → ${split.snapshot.destination}`
    : "our trip";
  return `Hey ${participant.name}! Your share for ${route} (Flight ${split.snapshot?.flightNumber || ""}) is ${participant.amount}. Pay here: ${link}`;
}
