import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { PlaneTakeoff, ShieldAlert, CheckCircle2 } from "lucide-react";
import Money from "../components/Money";
import SecurePaymentPanel from "../components/SecurePaymentPanel";
import { getSplit, markParticipantPaid } from "../utils/splitPay";

export default function SplitPayView() {
  const { bookingId, participantId } = useParams();
  const [split, setSplit] = useState(() => getSplit(bookingId));
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [showPay, setShowPay] = useState(false);

  const participant = split?.participants.find((p) => p.id === participantId);

  const handleConfirm = async () => {
    const updated = markParticipantPaid(bookingId, participantId, true);
    setSplit({ ...updated });
    setShowPay(false);
  };

  if (!split || !participant) {
    return (
      <div className="page-container narrow" style={{ paddingTop: 60, textAlign: "center" }}>
        <ShieldAlert size={40} style={{ color: "var(--text-muted)", marginBottom: 12 }} />
        <h2>Split link not found here</h2>
        <p className="muted" style={{ maxWidth: 440, margin: "10px auto" }}>
          This demo stores split-payment links in the trip organizer's browser only, so a
          link only resolves on the same device/browser it was created in. Ask the organizer
          to send a fresh link if you're on a different device.
        </p>
        <Link to="/" className="btn-solid" style={{ marginTop: 10, display: "inline-block" }}>
          Go to SkyBook Home
        </Link>
      </div>
    );
  }

  const { snapshot } = split;

  return (
    <div className="page-container narrow" style={{ paddingTop: 40, paddingBottom: 60 }}>
      <div className="split-view-header">
        <PlaneTakeoff size={22} />
        <div>
          <h2>You've been asked to chip in for a trip</h2>
          <p className="muted">
            Flight {snapshot?.flightNumber} · {snapshot?.source} → {snapshot?.destination} ·{" "}
            {snapshot?.travelDate}
          </p>
        </div>
      </div>

      <div className="split-view-card">
        <p className="muted">Hi {participant.name}, your share of this booking is</p>
        <h1 className="split-view-amount"><Money amount={participant.amount} /></h1>

        {participant.paid ? (
          <div className="split-paid-banner">
            <CheckCircle2 size={20} /> Paid — thanks!
          </div>
        ) : showPay ? (
          <SecurePaymentPanel
            paymentMethod={paymentMethod}
            onMethodChange={setPaymentMethod}
            amount={participant.amount}
            flightInfo={{ flightNumber: snapshot?.flightNumber, airlineName: "SkyBook Group Split" }}
            onBack={() => setShowPay(false)}
            onConfirm={handleConfirm}
          />
        ) : (
          <button type="button" className="btn-solid full-width" onClick={() => setShowPay(true)}>
            Pay My Share
          </button>
        )}
      </div>
    </div>
  );
}
