import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BellRing, BellPlus, Trash2, TrendingDown, TrendingUp } from "lucide-react";
import { flightsApi, airportsApi } from "../api/services";
import { useToast } from "../context/ToastContext";
import {
  getPriceAlerts,
  addPriceAlert,
  removePriceAlert,
  simulatePriceTrend,
} from "../utils/tripTools";
import Money from "../components/Money";
import EmptyState from "../components/EmptyState";
import "./PriceAlerts.css";

export default function PriceAlerts() {
  const [alerts, setAlerts] = useState([]);
  const [cities, setCities] = useState([]);
  const [source, setSource] = useState("");
  const [destination, setDestination] = useState("");
  const [targetPrice, setTargetPrice] = useState("");
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    setAlerts(getPriceAlerts());
    airportsApi
      .getAll()
      .then((res) => {
        const unique = [...new Map((res.data || []).map((a) => [a.city, a])).values()];
        setCities(unique);
      })
      .catch(() => setCities([]));
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!source || !destination || !targetPrice) {
      showToast("Fill in route and target price to create an alert.", "error");
      return;
    }
    if (source === destination) {
      showToast("Origin and destination can't be the same.", "error");
      return;
    }

    let matchedFlightId = null;
    try {
      const res = await flightsApi.search(source, destination);
      matchedFlightId = res.data?.[0]?.flightId ?? null;
    } catch {
      // no match yet — that's fine, alert still tracks the route generically
    }

    const updated = addPriceAlert({
      source,
      destination,
      targetPrice: Number(targetPrice),
      flightId: matchedFlightId,
    });
    setAlerts(updated);
    setSource("");
    setDestination("");
    setTargetPrice("");
    showToast(`Alert set for ${source} → ${destination}. We'll watch this route for you.`);
  };

  const handleRemove = (id) => {
    setAlerts(removePriceAlert(id));
  };

  const enriched = useMemo(
    () =>
      alerts.map((a) => {
        const trend = simulatePriceTrend(a.flightId || `${a.source}${a.destination}`.length, a.targetPrice * (1 + Math.random() * 0 + 0.15));
        const met = trend.current <= a.targetPrice;
        return { ...a, trend, met };
      }),
    [alerts]
  );

  return (
    <div className="page-container narrow">
      <div className="alerts-hero">
        <span className="alerts-eyebrow"><BellRing size={14} /> Price Alerts</span>
        <h1>Never miss a fare drop</h1>
        <p className="muted">
          Track routes you care about. We'll flag it here the moment the price
          dips to (or below) your target.
        </p>
      </div>

      <form className="alerts-form card-panel" onSubmit={handleAdd}>
        <div className="alerts-form-row">
          <div className="form-group">
            <label>From</label>
            <select value={source} onChange={(e) => setSource(e.target.value)}>
              <option value="">Select city</option>
              {cities.map((c) => <option key={c.city} value={c.city}>{c.city}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>To</label>
            <select value={destination} onChange={(e) => setDestination(e.target.value)}>
              <option value="">Select city</option>
              {cities.map((c) => <option key={c.city} value={c.city}>{c.city}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Alert me below</label>
            <input
              type="number"
              min="0"
              placeholder="e.g. 150"
              value={targetPrice}
              onChange={(e) => setTargetPrice(e.target.value)}
            />
          </div>
          <button type="submit" className="btn-solid">
            <BellPlus size={16} /> Create Alert
          </button>
        </div>
      </form>

      {enriched.length === 0 ? (
        <EmptyState message="No price alerts yet. Add a route above to start tracking fares." />
      ) : (
        <div className="alerts-list">
          {enriched.map((a) => (
            <div key={a.id} className={`alert-card ${a.met ? "alert-met" : ""}`}>
              <div className="alert-card-route">
                <strong>{a.source}</strong>
                <span className="alert-arrow">→</span>
                <strong>{a.destination}</strong>
              </div>
              <div className="alert-card-body">
                <div className="alert-card-price">
                  <span className="muted">Target</span>
                  <Money amount={a.targetPrice} />
                </div>
                <div className="alert-card-price">
                  <span className="muted">Current est.</span>
                  <span className={a.trend.dropped ? "price-down" : "price-up"}>
                    {a.trend.dropped ? <TrendingDown size={14} /> : <TrendingUp size={14} />}
                    <Money amount={a.trend.current} />
                  </span>
                </div>
                {a.met && <span className="badge badge-success">Target reached!</span>}
              </div>
              <div className="alert-card-actions">
                {a.flightId && (
                  <button className="btn-outline btn-sm" onClick={() => navigate(`/flights/${a.flightId}`)}>
                    View flight
                  </button>
                )}
                <button className="btn-outline btn-sm alert-remove" onClick={() => handleRemove(a.id)}>
                  <Trash2 size={14} /> Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
