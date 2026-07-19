import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Radar,
  Search,
  Plane,
  X,
  Gauge,
  Clock3,
  Info,
} from "lucide-react";

import { flightsApi } from "../api/services";
import AirlineLogo from "../components/AirlineLogo";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";
import {
  projectCity,
  simulateFlightState,
  pointOnRoute,
  PHASE_LABEL,
  formatClock,
} from "../utils/liveTracking";
import "./LiveFlightMap.css";

const MAP_W = 1000;
const MAP_H = 500;

const PHASE_FILTERS = [
  { key: "all", label: "All flights" },
  { key: "boarding", label: "Boarding" },
  { key: "enroute", label: "En Route" },
  { key: "landed", label: "Landed" },
];

export default function LiveFlightMap() {
  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [phaseFilter, setPhaseFilter] = useState("all");
  const [selectedId, setSelectedId] = useState(null);
  const [now, setNow] = useState(Date.now());
  const [mapImageFailed, setMapImageFailed] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    flightsApi
      .getAll()
      .then((res) => setFlights(res.data || []))
      .catch(() => setFlights([]))
      .finally(() => setLoading(false));
  }, []);

  // Ticks the simulation forward every second — this is what makes planes
  // "move" across the map. See utils/liveTracking.js for how positions are
  // derived (there's no live ADS-B feed on the backend yet).
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const tracked = useMemo(() => {
    return flights
      .filter((f) => f.source && f.destination)
      .map((f) => {
        const state = simulateFlightState(f, now);
        const p0 = projectCity(f.source, MAP_W, MAP_H);
        const p1 = projectCity(f.destination, MAP_W, MAP_H);
        const point =
          state.phase === "boarding"
            ? { ...p0, heading: 0 }
            : pointOnRoute(p0, p1, state.progress);
        return { ...f, ...state, p0, p1, point };
      });
  }, [flights, now]);

  const stats = useMemo(() => {
    return tracked.reduce(
      (acc, f) => {
        acc[f.phase] = (acc[f.phase] || 0) + 1;
        return acc;
      },
      { boarding: 0, enroute: 0, landed: 0 }
    );
  }, [tracked]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tracked.filter((f) => {
      if (phaseFilter !== "all" && f.phase !== phaseFilter) return false;
      if (!q) return true;
      return (
        f.flightNumber?.toLowerCase().includes(q) ||
        f.source?.toLowerCase().includes(q) ||
        f.destination?.toLowerCase().includes(q) ||
        f.airlineName?.toLowerCase().includes(q)
      );
    });
  }, [tracked, query, phaseFilter]);

  const selected = tracked.find((f) => f.flightId === selectedId) || null;

  // Unique airport nodes across whatever's currently visible on the map.
  const airportNodes = useMemo(() => {
    const map = new Map();
    visible.forEach((f) => {
      if (!map.has(f.source)) map.set(f.source, f.p0);
      if (!map.has(f.destination)) map.set(f.destination, f.p1);
    });
    return [...map.entries()].map(([name, pos]) => ({ name, ...pos }));
  }, [visible]);

  return (
    <div className="page-container livemap-page">
      <div className="livemap-hero">
        <span className="livemap-eyebrow">
          <Radar size={14} className="livemap-radar-spin" /> Live Tracking
        </span>
        <h1>Live Flight Map</h1>
        <p className="muted">
          Watch scheduled flights move from gate to gate in real time.
        </p>

        <div className="livemap-stats">
          <div className="livemap-stat">
            <span className="livemap-dot dot-boarding" />
            <strong>{stats.boarding}</strong> Boarding
          </div>
          <div className="livemap-stat">
            <span className="livemap-dot dot-enroute" />
            <strong>{stats.enroute}</strong> En Route
          </div>
          <div className="livemap-stat">
            <span className="livemap-dot dot-landed" />
            <strong>{stats.landed}</strong> Landed
          </div>
        </div>
      </div>

      {loading ? (
        <Loader label="Connecting to the live board..." />
      ) : tracked.length === 0 ? (
        <EmptyState message="No scheduled flights to track right now." />
      ) : (
        <>
          <div className="livemap-toolbar">
            <div className="livemap-search">
              <Search size={16} />
              <input
                placeholder="Search flight number, airline, or city..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <div className="livemap-filters">
              {PHASE_FILTERS.map((p) => (
                <button
                  key={p.key}
                  className={`livemap-filter-chip ${phaseFilter === p.key ? "active" : ""}`}
                  onClick={() => setPhaseFilter(p.key)}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="livemap-layout">
            <aside className="livemap-sidebar">
              {visible.length === 0 && (
                <p className="muted livemap-sidebar-empty">No flights match your search.</p>
              )}
              {visible.map((f) => (
                <button
                  key={f.flightId}
                  className={`livemap-flight-row ${selectedId === f.flightId ? "active" : ""}`}
                  onClick={() => setSelectedId(f.flightId === selectedId ? null : f.flightId)}
                >
                  <AirlineLogo name={f.airlineName} size={22} />
                  <div className="livemap-flight-row-main">
                    <strong>{f.flightNumber}</strong>
                    <span className="muted">{f.source} → {f.destination}</span>
                  </div>
                  <span className={`livemap-phase-pill phase-${f.phase}`}>
                    {PHASE_LABEL[f.phase]}
                  </span>
                </button>
              ))}
            </aside>

            <div className="livemap-canvas">
              <div className={`livemap-ocean ${mapImageFailed ? "livemap-ocean-fallback" : ""}`}>
                {!mapImageFailed && (
                  <img
                    className="livemap-world-img"
                    src="https://commons.wikimedia.org/wiki/Special:FilePath/BlankMap-World-Equirectangular.svg"
                    alt=""
                    draggable={false}
                    onError={() => setMapImageFailed(true)}
                  />
                )}
              </div>

              <svg
                className="livemap-svg"
                viewBox={`0 0 ${MAP_W} ${MAP_H}`}
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="livemapRoute" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="var(--blue)" />
                    <stop offset="100%" stopColor="var(--purple)" />
                  </linearGradient>
                </defs>

                {visible.map((f) => {
                  const mid = pointOnRoute(f.p0, f.p1, 0.5);
                  const isActive = selectedId === f.flightId;
                  return (
                    <path
                      key={`route-${f.flightId}`}
                      d={`M ${f.p0.x} ${f.p0.y} Q ${mid.control.x} ${mid.control.y} ${f.p1.x} ${f.p1.y}`}
                      className={`livemap-route ${isActive ? "livemap-route-active" : ""}`}
                    />
                  );
                })}

                {airportNodes.map((a) => (
                  <g key={a.name} className="livemap-airport">
                    <circle cx={a.x} cy={a.y} r="8" className="livemap-airport-glow" />
                    <circle cx={a.x} cy={a.y} r="3.4" className="livemap-airport-dot" />
                    <text x={a.x} y={a.y - 8} textAnchor="middle" className="livemap-airport-label">
                      {a.name}
                    </text>
                  </g>
                ))}
              </svg>

              <div className="livemap-markers">
                {visible.map((f) => {
                  const left = (f.point.x / MAP_W) * 100;
                  const top = (f.point.y / MAP_H) * 100;
                  const heading = f.phase === "enroute" ? f.point.heading : -45;
                  const isActive = selectedId === f.flightId;
                  return (
                    <button
                      key={`marker-${f.flightId}`}
                      className={`livemap-marker phase-${f.phase} ${isActive ? "active" : ""}`}
                      style={{ left: `${left}%`, top: `${top}%` }}
                      onClick={() => setSelectedId(f.flightId === selectedId ? null : f.flightId)}
                      title={`${f.flightNumber} · ${PHASE_LABEL[f.phase]}`}
                    >
                      <span className="livemap-marker-pulse" />
                      <Plane
                        size={16}
                        style={{ transform: `rotate(${heading + 90}deg)` }}
                      />
                    </button>
                  );
                })}
              </div>

              <div className="livemap-legend">
                <span><span className="livemap-dot dot-boarding" /> Boarding</span>
                <span><span className="livemap-dot dot-enroute" /> En Route</span>
                <span><span className="livemap-dot dot-landed" /> Landed</span>
              </div>

              {selected && (
                <div className="livemap-detail">
                  <button className="livemap-detail-close" onClick={() => setSelectedId(null)}>
                    <X size={14} />
                  </button>
                  <div className="livemap-detail-head">
                    <AirlineLogo name={selected.airlineName} size={26} />
                    <div>
                      <strong>{selected.flightNumber}</strong>
                      <span className="muted"> · {selected.airlineName}</span>
                    </div>
                  </div>
                  <div className="livemap-detail-route">
                    {selected.source} <span>→</span> {selected.destination}
                  </div>
                  <div className="livemap-detail-rows">
                    <div>
                      <span className={`livemap-phase-pill phase-${selected.phase}`}>
                        {PHASE_LABEL[selected.phase]}
                      </span>
                    </div>
                    <div className="muted">
                      <Clock3 size={13} /> Next update in {formatClock(selected.tRemaining)}
                    </div>
                    {selected.phase === "enroute" && (
                      <div className="muted">
                        <Gauge size={13} /> {Math.round(selected.progress * 100)}% of route flown
                      </div>
                    )}
                  </div>
                  <button
                    className="btn-outline btn-sm livemap-detail-btn"
                    onClick={() => navigate(`/flights/${selected.flightId}`)}
                  >
                    View flight details
                  </button>
                </div>
              )}
            </div>
          </div>

          <p className="muted livemap-disclaimer">
            <Info size={13} /> Positions shown here are a live-style simulation for demo purposes — connect a real ADS-B / position feed on the backend to track actual aircraft.
          </p>
        </>
      )}
    </div>
  );
}
