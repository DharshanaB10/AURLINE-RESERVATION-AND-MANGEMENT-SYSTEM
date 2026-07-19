// ============================================================================
// riskInsights.js
// Lightweight, explainable heuristics that flag payments/bookings worth a
// human's second look. This is NOT a machine-learning model — it's simple,
// transparent rules an admin can trust and reason about, which is exactly
// what you want for a first fraud-review pass:
//
//   1. Repeated payment failures from the same passenger (possible card
//      testing / stolen-card attempts).
//   2. A payment amount far above the typical fare for that same flight
//      (possible data-entry error or manipulated payment payload).
//   3. A burst of bookings made by the same passenger in a very short
//      window (possible bot / scalping activity).
// ============================================================================

const FAILED_ATTEMPTS_THRESHOLD = 2;
const AMOUNT_DEVIATION_THRESHOLD = 0.5; // 50% above the flight's average fare
const BURST_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const BURST_COUNT_THRESHOLD = 3;

export function buildRiskReport(bookings, payments) {
  const bookingsById = new Map(bookings.map((b) => [b.bookingId, b]));

  // --- Rule 1: repeated failed payments per user ---------------------------
  const failuresByUser = new Map();
  payments.forEach((p) => {
    if (p.paymentStatus !== "Failed") return;
    const booking = bookingsById.get(p.bookingId);
    const key = booking?.userName || `booking-${p.bookingId}`;
    failuresByUser.set(key, (failuresByUser.get(key) || 0) + 1);
  });

  const failureFlags = [];
  failuresByUser.forEach((count, userName) => {
    if (count >= FAILED_ATTEMPTS_THRESHOLD) {
      failureFlags.push({
        type: "Repeated Payment Failures",
        severity: count >= FAILED_ATTEMPTS_THRESHOLD + 2 ? "High" : "Medium",
        subject: userName,
        detail: `${count} failed payment attempts recorded.`,
      });
    }
  });

  // --- Rule 2: amount far above the average for that flight ----------------
  const amountsByFlight = new Map();
  bookings.forEach((b) => {
    if (!b.flightNumber || !b.totalAmount) return;
    const list = amountsByFlight.get(b.flightNumber) || [];
    list.push(Number(b.totalAmount));
    amountsByFlight.set(b.flightNumber, list);
  });

  const amountFlags = [];
  payments.forEach((p) => {
    const booking = bookingsById.get(p.bookingId);
    if (!booking?.flightNumber) return;
    const amounts = amountsByFlight.get(booking.flightNumber) || [];
    if (amounts.length < 2) return;
    const avg = amounts.reduce((s, a) => s + a, 0) / amounts.length;
    const amount = Number(p.amount || 0);
    if (avg > 0 && amount > avg * (1 + AMOUNT_DEVIATION_THRESHOLD)) {
      amountFlags.push({
        type: "Unusual Payment Amount",
        severity: amount > avg * 2 ? "High" : "Medium",
        subject: booking.userName || `Booking #${p.bookingId}`,
        detail: `₹${amount.toLocaleString()} paid vs. ~₹${Math.round(avg).toLocaleString()} average for flight ${booking.flightNumber}.`,
      });
    }
  });

  // --- Rule 3: booking bursts in a short window per user --------------------
  // Bookings don't carry a creation timestamp in this schema, so payment
  // timestamps (created moments after each booking) are used as a reliable
  // proxy for "when the booking happened".
  const bookingsByUser = new Map();
  payments.forEach((p) => {
    const booking = bookingsById.get(p.bookingId);
    if (!booking?.userName || !p.paymentDate) return;
    const list = bookingsByUser.get(booking.userName) || [];
    list.push(new Date(p.paymentDate).getTime());
    bookingsByUser.set(booking.userName, list);
  });

  const burstFlags = [];
  bookingsByUser.forEach((timestamps, userName) => {
    const sorted = [...timestamps].sort((a, b) => a - b);
    for (let i = 0; i < sorted.length; i++) {
      let count = 1;
      for (let j = i + 1; j < sorted.length; j++) {
        if (sorted[j] - sorted[i] <= BURST_WINDOW_MS) count++;
      }
      if (count >= BURST_COUNT_THRESHOLD) {
        burstFlags.push({
          type: "Rapid Booking Burst",
          severity: count >= BURST_COUNT_THRESHOLD + 2 ? "High" : "Medium",
          subject: userName,
          detail: `${count} bookings placed within a 10-minute window.`,
        });
        break;
      }
    }
  });

  const flags = [...failureFlags, ...amountFlags, ...burstFlags];
  const severityRank = { High: 0, Medium: 1, Low: 2 };
  flags.sort((a, b) => severityRank[a.severity] - severityRank[b.severity]);

  return {
    flags,
    highCount: flags.filter((f) => f.severity === "High").length,
    mediumCount: flags.filter((f) => f.severity === "Medium").length,
  };
}
