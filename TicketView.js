import { useEffect, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import QRCode from "qrcode";
import { Printer, PlaneTakeoff, Share2 } from "lucide-react";
import { bookingsApi, ticketsApi, passengersApi, paymentsApi, seatsApi, flightsApi } from "../api/services";
import { useToast } from "../context/ToastContext";
import Money from "../components/Money";
import AirlineLogo from "../components/AirlineLogo";
import Loader from "../components/Loader";

export default function TicketView() {
  const { bookingId } = useParams();
  const { showToast } = useToast();
  const [booking, setBooking] = useState(null);
  const [ticket, setTicket] = useState(null);
  const [passengers, setPassengers] = useState([]);
  const [payment, setPayment] = useState(null);
  const [seatNumbers, setSeatNumbers] = useState([]);
  const [seatClass, setSeatClass] = useState(null);
  const [flight, setFlight] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const qrCanvasRef = useRef(null);

  useEffect(() => {
    Promise.all([
      bookingsApi.getById(bookingId),
      ticketsApi.getByBooking(bookingId).catch(() => ({ data: null })),
      passengersApi.getByBooking(bookingId).catch(() => ({ data: [] })),
      paymentsApi.getByBooking(bookingId).catch(() => ({ data: null })),
    ])
      .then(([b, t, p, pay]) => {
        setBooking(b.data);
        setTicket(t.data);
        setPassengers(p.data || []);
        setPayment(pay.data);

        // Best-effort seat lookup: matches seats already tagged to this
        // booking. Requires the Seats model to expose `bookingId` — until
        // then this quietly renders nothing extra. See BACKEND_CHANGES_NEEDED.md.
        if (b.data?.flightId) {
          seatsApi
            .getByFlight(b.data.flightId)
            .then((res) => {
              const mine = (res.data || []).filter(
                (s) => Number(s.bookingId) === Number(bookingId)
              );
              setSeatNumbers(mine.map((s) => s.seatNumber));
              setSeatClass(mine[0]?.classType || null);
            })
            .catch(() => setSeatNumbers([]));

          flightsApi
            .getById(b.data.flightId)
            .then((res) => setFlight(res.data))
            .catch(() => setFlight(null));
        }
      })
      .catch(() => setError("Unable to load this booking."))
      .finally(() => setLoading(false));
  }, [bookingId]);

  // Render a real, scannable QR code encoding the booking's verification
  // details (no external QR service, no placeholder image).
  useEffect(() => {
    if (!booking || !qrCanvasRef.current) return;
    const payload = JSON.stringify({
      bookingId: booking.bookingId,
      flightNumber: booking.flightNumber,
      travelDate: booking.travelDate,
      ticketNumber: ticket?.ticketNumber || null,
      status: booking.bookingStatus,
    });
    QRCode.toCanvas(qrCanvasRef.current, payload, {
      width: 120,
      margin: 1,
      color: { dark: "#0b2447", light: "#ffffff" },
    }).catch(() => {});
  }, [booking, ticket]);

  // Boarding time is derived from the flight's real departure time (not a
  // fabricated value) — industry-standard ~45 min before departure.
  const boardingTime = (() => {
    if (!flight?.departureTime) return null;
    const d = new Date(flight.departureTime);
    if (Number.isNaN(d.getTime())) return null;
    d.setMinutes(d.getMinutes() - 45);
    return d;
  })();

  const handleShare = async () => {
    const text = `My SkyBook flight ${booking.flightNumber} on ${booking.travelDate} — Booking #${booking.bookingId}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "My SkyBook Ticket", text });
      } catch {
        // user cancelled share - no action needed
      }
    } else {
      await navigator.clipboard.writeText(text);
      showToast("Trip details copied to clipboard!");
    }
  };

  if (loading) return <Loader label="Preparing your ticket..." />;
  if (error || !booking) return <div className="page-container narrow"><div className="alert alert-error">{error || "Booking not found."}</div></div>;

  return (
    <div className="page-container narrow">
      <div className="no-print" style={{ display: "flex", justifyContent: "space-between", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <Link to="/my-bookings" className="btn-outline">← Back to My Bookings</Link>
        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn-outline" onClick={handleShare}>
            <Share2 size={15} style={{ verticalAlign: "-2px", marginRight: 6 }} /> Share
          </button>
          <button className="btn-solid" onClick={() => window.print()}>
            <Printer size={15} style={{ verticalAlign: "-2px", marginRight: 6 }} /> Print / Save PDF
          </button>
        </div>
      </div>

      <div className="boarding-pass" id="printable-ticket">
        <div className="boarding-pass-main">
          <div className="ticket-header">
            <div className="ticket-brand">
              <AirlineLogo name={booking.flightNumber?.replace(/[0-9]/g, "") || "Airline"} size={30} />
              <span><PlaneTakeoff size={18} style={{ verticalAlign: "-3px" }} /> SkyBook E-Ticket</span>
            </div>
            <span className={`badge badge-${booking.bookingStatus === "Confirmed" ? "success" : "danger"}`}>
              {booking.bookingStatus}
            </span>
          </div>

          <div className="ticket-route">
            <div>
              <div className="ticket-label">Flight</div>
              <div className="ticket-value">{booking.flightNumber}</div>
            </div>
            <div>
              <div className="ticket-label">Travel Date</div>
              <div className="ticket-value">{booking.travelDate}</div>
            </div>
            <div>
              <div className="ticket-label">Booking ID</div>
              <div className="ticket-value">#{booking.bookingId}</div>
            </div>
          </div>

          <div className="ticket-route">
            <div>
              <div className="ticket-label">Boarding Time</div>
              <div className="ticket-value">
                {boardingTime ? boardingTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "See airport display"}
              </div>
            </div>
            <div>
              <div className="ticket-label">Seat(s)</div>
              <div className="ticket-value">{seatNumbers.length > 0 ? seatNumbers.join(", ") : "Assigned at check-in"}</div>
            </div>
            <div>
              <div className="ticket-label">Class</div>
              <div className="ticket-value">{seatClass || "—"}</div>
            </div>
          </div>

          <hr />

          {ticket && (
            <div className="ticket-section">
              <div className="ticket-label">Ticket Number</div>
              <div className="ticket-code">{ticket.ticketNumber}</div>
            </div>
          )}

          <div className="ticket-section">
            <div className="ticket-label">Passenger(s)</div>
            {passengers.length === 0 && <p className="muted">No passenger details recorded.</p>}
            <ul className="ticket-passenger-list">
              {passengers.map((p) => (
                <li key={p.passengerId}>
                  {p.firstName} {p.lastName} — {p.gender}, {p.age} yrs — Passport: {p.passportNumber} ({p.nationality})
                </li>
              ))}
            </ul>
          </div>

          {payment && (
            <div className="ticket-section">
              <div className="ticket-label">Payment</div>
              <div>{payment.paymentMethod} · Transaction {payment.transactionId} · <strong><Money amount={payment.amount} /></strong> ({payment.paymentStatus})</div>
            </div>
          )}
        </div>

        <div className="boarding-pass-stub">
          <div className="stub-label">BOARDING</div>
          <div className="stub-flight">{booking.flightNumber}</div>
          <div className="stub-date">{booking.travelDate}</div>
          <canvas ref={qrCanvasRef} className="ticket-qr no-print-invert" />
          <div className="ticket-barcode-stub">{String(booking.bookingId).padStart(8, "0")}</div>
        </div>
      </div>

      <p className="muted no-print" style={{ textAlign: "center", marginTop: 12 }}>
        Please carry a valid photo ID matching passport details at the airport.
      </p>
    </div>
  );
}
