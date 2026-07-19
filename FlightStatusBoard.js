import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { RadioTower, Search, PlaneTakeoff, PlaneLanding, RefreshCw } from "lucide-react";
import { flightsApi } from "../api/services";
import AirlineLogo from "../components/AirlineLogo";
import Loader from "../components/Loader";
import "./FlightStatusBoard.css";

// Deterministic "live" status derived from the flight's scheduled time, so
// the board feels alive on every refresh without needing a real-time feed
// from the backend.
function deriveStatus(flight) {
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

export default function FlightStatusBoard() {
  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [tick, setTick] = useState(0);
  const [now, setNow] = useState(new Date());
  const navigate = useNavigate();

  const load = () => {
    setLoading(true);
    flightsApi
      .getAll()
      .then((res) => setFlights(res.data || []))
      .catch(() => setFlights([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  // Auto-refresh the "board" every 20s and re-derive statuses/clock.
  useEffect(() => {
    const interval = setInterval(() => {
      setNow(new Date());
      setTick((t) => t + 1);
    }, 20000);
    const clock = setInterval(() => setNow(new Date()), 1000);
    return () => { clearInterval(interval); clearInterval(clock); };
  }, []);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return flights
      .filter((f) => {
        if (!q) return true;
        return (
          f.flightNumber?.toLowerCase().includes(q) ||
          f.source?.toLowerCase().includes(q) ||
          f.destination?.toLowerCase().includes(q) ||
          f.airlineName?.toLowerCase().includes(q)
        );
      })
      .map((f) => ({ ...f, status: deriveStatus(f) }))
      .sort((a, b) => new Date(a.departureTime || 0) - new Date(b.departureTime || 0));
  }, [flights, query, tick]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="page-container">
      <div className="status-board-hero">
        <span className="status-board-eyebrow"><RadioTower size={14} /> Live Board</span>
        <h1>Departures &amp; Arrivals</h1>
        <p className="muted">
          Real-time-style status for every scheduled flight — auto-refreshing.
        </p>
        <div className="status-board-clock">{now.toLocaleTimeString()}</div>
      </div>

      <div className="status-board-toolbar">
        <div className="status-board-search">
          <Search size={16} />
          <input
            placeholder="Search flight number, airline, or city..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <button className="btn-outline btn-sm" onClick={load}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {loading ? (
        <Loader label="Fetching live board..." />
      ) : (
        <div className="status-board-table-wrap">
          <table className="status-board-table">
            <thead>
              <tr>
                <th>Flight</th>
                <th><PlaneTakeoff size={13} /> From</th>
                <th><PlaneLanding size={13} /> To</th>
                <th>Departs</th>
                <th>Status</th>
                <th>Seats</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((f) => (
                <tr key={f.flightId} onClick={() => navigate(`/flights/${f.flightId}`)}>
                  <td>
                    <div className="status-board-flightcell">
                      <AirlineLogo name={f.airlineName} size={22} />
                      <div>
                        <strong>{f.flightNumber}</strong>
                        <div className="muted status-board-airline">{f.airlineName}</div>
                      </div>
                    </div>
                  </td>
                  <td>{f.source}</td>
                  <td>{f.destination}</td>
                  <td>{f.departureTime ? new Date(f.departureTime).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "—"}</td>
                  <td>
                    <span className={`status-pill status-${f.status.tone}`}>
                      <span className="status-pulse" /> {f.status.label}
                    </span>
                  </td>
                  <td>{f.availableSeats ?? "—"}</td>
                  <td className="status-board-arrow">→</td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr><td colSpan={7} className="muted" style={{ textAlign: "center", padding: 24 }}>No flights match your search.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
