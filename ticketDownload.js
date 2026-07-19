// ============================================================================
// ticketDownload.js
// Builds a plain-text e-ticket/boarding-pass summary and triggers a real
// browser file download (Blob + anchor), the same pattern already used for
// CSV reports elsewhere in the app. This is what powers "download my ticket"
// in the AI Assistant — TicketView.js still offers a printable/PDF version
// via window.print(), this is a lighter-weight, instant alternative.
// ============================================================================

function line(char = "-", len = 42) {
  return char.repeat(len);
}

export function buildTicketText({ booking, ticket, passengers = [], payment, seatNumbers = [], seatClass }) {
  const passengerNames = passengers.length
    ? passengers.map((p) => p.fullName || p.name || "Passenger").join(", ")
    : "See booking for passenger details";

  const rows = [
    line("="),
    "        SKYBOOK E-TICKET / BOARDING PASS",
    line("="),
    `PNR: BK${booking.bookingId}X9`,
    `Flight: ${booking.flightNumber || "—"}`,
    `Status: ${booking.bookingStatus || "—"}`,
    `Route: ${booking.source || "—"}  ->  ${booking.destination || "—"}`,
    `Travel Date: ${booking.travelDate || "—"}`,
    `Seat(s): ${seatNumbers.length ? seatNumbers.join(", ") : "Assigned at check-in"}`,
    `Class: ${seatClass || "—"}`,
    `Passenger(s): ${passengerNames}`,
    `Ticket No: ${ticket?.ticketNumber || "—"}`,
    `Amount Paid: ₹${(payment?.amount ?? booking.totalAmount ?? 0).toLocaleString()}`,
    line(),
    "Thank you for flying SkyBook! Arrive at least 2 hours",
    "before departure for domestic flights.",
    line("="),
  ];

  return rows.join("\n");
}

export function triggerTextDownload(filename, content) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
