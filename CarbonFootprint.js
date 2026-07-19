import { useEffect, useMemo, useState } from "react";
import { Leaf, TreePine, Car, Download, ShieldCheck, Award } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { bookingsApi } from "../api/services";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";
import Modal from "../components/Modal";
import {
  computeFootprint, readOffsets, pledgeOffset,
} from "../utils/carbonFootprint";
import "./CarbonFootprint.css";

const OFFSET_OPTIONS = [
  { amount: 50, kg: 40 },
  { amount: 100, kg: 90 },
  { amount: 250, kg: 250 },
];

function downloadCsv(footprint, filename) {
  const header = ["Flight", "Route", "Travel Date", "Distance (km)", "CO2 (kg)"];
  const lines = [header.join(",")];
  footprint.trips.forEach((t) => {
    lines.push(
      [
        t.flightNumber,
        `${t.source || "—"} to ${t.destination || "—"}`,
        t.travelDate ? new Date(t.travelDate).toLocaleDateString() : "",
        t.distanceKm,
        t.co2Kg,
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(",")
    );
  });
  lines.push("");
  lines.push(`"Total",,,"${footprint.totalDistance} km","${footprint.totalCo2} kg"`);

  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export default function CarbonFootprint() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [bookings, setBookings] = useState([]);
  const [offsets, setOffsets] = useState([]);
  const [pledging, setPledging] = useState(null);

  useEffect(() => {
    if (!user) return;
    setOffsets(readOffsets(user.userId));
    bookingsApi
      .getByUser(user.userId)
      .then((res) => setBookings(res.data || []))
      .catch(() => showToast("Could not load your trip history.", "error"))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const footprint = useMemo(() => computeFootprint(bookings), [bookings]);
  const offsetKg = useMemo(
    () => offsets.reduce((sum, o) => sum + Number(o.kgOffset || 0), 0),
    [offsets]
  );
  const netCo2 = Math.max(0, footprint.totalCo2 - offsetKg);

  const handlePledge = (option) => {
    const entry = pledgeOffset(user.userId, option);
    setOffsets((prev) => [entry, ...prev]);
    showToast(`Thank you! ${option.kg}kg offset pledged — certificate ${entry.certificateId}`);
    setPledging(null);
  };

  const handleDownload = () => {
    if (footprint.trips.length === 0) {
      showToast("No trips to report yet.", "error");
      return;
    }
    downloadCsv(footprint, `skybook-carbon-report-${new Date().toISOString().slice(0, 10)}.csv`);
    showToast("Sustainability report downloaded.");
  };

  if (loading) return <Loader label="Calculating your flight emissions..." />;

  return (
    <div className="carbon-page">
      <div className="rewards-header">
        <div>
          <h2><Leaf size={22} style={{ verticalAlign: "-4px" }} /> Carbon Footprint Tracker</h2>
          <p className="muted">An estimate of your travel emissions, and how to offset them.</p>
        </div>
        <button className="btn-outline" onClick={handleDownload}>
          <Download size={15} /> Download Report (CSV)
        </button>
      </div>

      {footprint.trips.length === 0 ? (
        <EmptyState message="Book a flight to start tracking your travel footprint." />
      ) : (
        <>
          <div className="carbon-stat-grid">
            <div className="carbon-stat-card" style={{ borderTopColor: footprint.tier.color }}>
              <span className="stat-card-icon"><Leaf size={18} /></span>
              <span className="stat-value">{footprint.totalCo2.toLocaleString()} kg</span>
              <span className="stat-label">Total CO₂ (est.)</span>
            </div>
            <div className="carbon-stat-card" style={{ borderTopColor: "var(--blue)" }}>
              <span className="stat-card-icon"><Car size={18} /></span>
              <span className="stat-value">{footprint.carEquivalentKm.toLocaleString()} km</span>
              <span className="stat-label">Equivalent Car Travel</span>
            </div>
            <div className="carbon-stat-card" style={{ borderTopColor: "var(--teal)" }}>
              <span className="stat-card-icon"><TreePine size={18} /></span>
              <span className="stat-value">{footprint.treesToOffset}</span>
              <span className="stat-label">Trees / Year to Offset</span>
            </div>
            <div className="carbon-stat-card" style={{ borderTopColor: "var(--purple)" }}>
              <span className="stat-card-icon"><ShieldCheck size={18} /></span>
              <span className="stat-value">{netCo2.toLocaleString()} kg</span>
              <span className="stat-label">Net After Offsets</span>
            </div>
          </div>

          <div className="carbon-tier-banner" style={{ background: footprint.tier.color }}>
            <Award size={18} />
            Your travel tier: <strong>{footprint.tier.key}</strong>
          </div>

          <div className="card-panel">
            <h4>Offset Your Footprint</h4>
            <p className="muted" style={{ marginTop: -4, marginBottom: 16 }}>
              Symbolic offset pledges — pick an amount and we'll issue a certificate.
            </p>
            <div className="offset-option-row">
              {OFFSET_OPTIONS.map((opt) => (
                <div className="offset-option-card" key={opt.amount}>
                  <span className="offset-amount">₹{opt.amount}</span>
                  <span className="offset-kg">offsets ~{opt.kg}kg CO₂</span>
                  <button className="btn-solid btn-sm" onClick={() => setPledging(opt)}>
                    Offset Now
                  </button>
                </div>
              ))}
            </div>
          </div>

          {offsets.length > 0 && (
            <div className="card-panel" style={{ marginTop: 20 }}>
              <h4>Your Offset Certificates</h4>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Certificate</th>
                      <th>CO₂ Offset</th>
                      <th>Amount</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {offsets.map((o) => (
                      <tr key={o.id}>
                        <td><code>{o.certificateId}</code></td>
                        <td>{o.kgOffset} kg</td>
                        <td>₹{o.amount}</td>
                        <td>{new Date(o.pledgedAt).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="card-panel" style={{ marginTop: 20 }}>
            <h4>Trip Breakdown</h4>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Flight</th>
                    <th>Route</th>
                    <th>Travel Date</th>
                    <th>Distance</th>
                    <th>CO₂</th>
                  </tr>
                </thead>
                <tbody>
                  {footprint.trips.map((t) => (
                    <tr key={t.bookingId}>
                      <td>{t.flightNumber}</td>
                      <td>{t.source || "—"} → {t.destination || "—"}</td>
                      <td>{t.travelDate ? new Date(t.travelDate).toLocaleDateString() : "—"}</td>
                      <td>{t.distanceKm.toLocaleString()} km</td>
                      <td>{t.co2Kg.toLocaleString()} kg</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {pledging && (
        <Modal title="Confirm Offset Pledge" onClose={() => setPledging(null)}>
          <p>
            Pledge ₹{pledging.amount} to offset ~{pledging.kg}kg of CO₂?
            You'll receive a certificate immediately.
          </p>
          <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
            <button className="btn-solid" onClick={() => handlePledge(pledging)}>
              Confirm Pledge
            </button>
            <button className="btn-outline" onClick={() => setPledging(null)}>
              Cancel
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
