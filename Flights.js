import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Heart, Clock3, LayoutGrid, List, Scale, MapPin, ArrowRight, Search } from "lucide-react";
import { flightsApi, airportsApi } from "../api/services";
import { usePreferences } from "../context/PreferencesContext";
import { useLanguage } from "../context/LanguageContext";
import AirlineLogo from "../components/AirlineLogo";
import Money from "../components/Money";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";
import Modal from "../components/Modal";
import EcoBadge from "../components/EcoBadge";
import VoiceSearchButton from "../components/VoiceSearchButton";

const TIME_CHIPS = [
  { key: "morning", test: (h) => h >= 5 && h < 12 },
  { key: "afternoon", test: (h) => h >= 12 && h < 17 },
  { key: "evening", test: (h) => h >= 17 && h < 21 },
  { key: "night", test: (h) => h >= 21 || h < 5 },
];

// Three tasteful, curated accent gradients — cycled per card so the grid
// has variety without turning into a rainbow.
const ACCENTS = ["accent-brand", "accent-warm", "accent-cool"];

function cityImage(seedText, w = 160, h = 160) {
  const seed = encodeURIComponent(String(seedText || "travel").trim().toLowerCase());
  return `https://picsum.photos/seed/${seed}/${w}/${h}`;
}

export default function Flights() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [flights, setFlights] = useState([]);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [source, setSource] = useState(searchParams.get("source") || "");
  const [destination, setDestination] = useState(searchParams.get("destination") || "");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState("price-asc");
  const [viewMode, setViewMode] = useState("list");
  const [activeChip, setActiveChip] = useState(null);
  const [compareIds, setCompareIds] = useState([]);
  const [showCompare, setShowCompare] = useState(false);

  const navigate = useNavigate();
  const { isSaved, toggleSaved, recentFlights } = usePreferences();
  const { t } = useLanguage();

  const loadFlights = async () => {
    setLoading(true);
    setError("");
    try {
      const src = searchParams.get("source");
      const dest = searchParams.get("destination");
      let res;
      if (src && dest) {
        res = await flightsApi.search(src, dest);
      } else {
        res = await flightsApi.getAll();
      }
      setFlights(res.data || []);
    } catch (err) {
      setError(t("flights.loadError"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFlights();
    airportsApi.getAll().then((res) => {
      const unique = [...new Map((res.data || []).map((a) => [a.city, a])).values()];
      setCities(unique);
    }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleFilter = (e) => {
    e.preventDefault();
    const params = {};
    if (source) params.source = source;
    if (destination) params.destination = destination;
    setSearchParams(params);
  };

  const handleVoiceParsed = (parsed) => {
    const nextSource = parsed.matchedSource ? parsed.source : source;
    const nextDestination = parsed.matchedDestination ? parsed.destination : destination;
    setSource(nextSource);
    setDestination(nextDestination);

    const params = {};
    if (nextSource) params.source = nextSource;
    if (nextDestination) params.destination = nextDestination;
    setSearchParams(params);
  };

  const clearFilter = () => {
    setSource("");
    setDestination("");
    setMaxPrice("");
    setActiveChip(null);
    setSearchParams({});
  };

  const toggleCompare = (flightId) => {
    setCompareIds((prev) => {
      if (prev.includes(flightId)) return prev.filter((id) => id !== flightId);
      if (prev.length >= 3) return prev;
      return [...prev, flightId];
    });
  };

  const visibleFlights = useMemo(() => {
    let list = [...flights];
    if (maxPrice) list = list.filter((f) => Number(f.price) <= Number(maxPrice));
    if (activeChip) {
      const chip = TIME_CHIPS.find((c) => c.key === activeChip);
      list = list.filter((f) => f.departureTime && chip.test(new Date(f.departureTime).getHours()));
    }
    switch (sortBy) {
      case "price-asc": list.sort((a, b) => a.price - b.price); break;
      case "price-desc": list.sort((a, b) => b.price - a.price); break;
      case "departure-asc": list.sort((a, b) => new Date(a.departureTime) - new Date(b.departureTime)); break;
      case "seats-desc": list.sort((a, b) => b.availableSeats - a.availableSeats); break;
      default: break;
    }
    return list;
  }, [flights, maxPrice, activeChip, sortBy]);

  const compareFlights = flights.filter((f) => compareIds.includes(f.flightId));

  return (
    <div className="page-container flights-page">
      {/* ===== Hero with floating search card ===== */}
      <div
        className="flights-hero"
        style={{ backgroundImage: `linear-gradient(160deg, rgba(11,36,71,0.82), rgba(28,109,208,0.55)), url(${cityImage("clouds airplane sky", 1400, 420)})` }}
      >
        <span className="flights-hero-eyebrow">{t("flights.eyebrow")}</span>
        <h1 className="flights-hero-title">{t("flights.heroTitle")}</h1>
        <p className="flights-hero-sub">{t("flights.heroSubtitle")}</p>
      </div>

      <datalist id="city-options">
        {cities.map((c) => <option key={c.airportId} value={c.city} />)}
      </datalist>

      <form className="flights-search-card" onSubmit={handleFilter}>
        <div className="fsc-field">
          <label>{t("flights.from")}</label>
          <input list="city-options" placeholder={t("flights.originPlaceholder")} value={source} onChange={(e) => setSource(e.target.value)} />
        </div>
        <div className="fsc-swap"><ArrowRight size={16} /></div>
        <div className="fsc-field">
          <label>{t("flights.to")}</label>
          <input list="city-options" placeholder={t("flights.destinationPlaceholder")} value={destination} onChange={(e) => setDestination(e.target.value)} />
        </div>
        <div className="fsc-field fsc-field-sm">
          <label>{t("flights.maxPrice")}</label>
          <input placeholder={t("flights.maxPriceAny")} type="number" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} />
        </div>
        <div className="fsc-field fsc-field-sm">
          <label>{t("flights.sortBy")}</label>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="price-asc">{t("flights.sortPriceAsc")}</option>
            <option value="price-desc">{t("flights.sortPriceDesc")}</option>
            <option value="departure-asc">{t("flights.sortDepartureAsc")}</option>
            <option value="seats-desc">{t("flights.sortSeatsDesc")}</option>
          </select>
        </div>
        <VoiceSearchButton
          cityNames={cities.map((c) => c.city)}
          onParsed={handleVoiceParsed}
          className="fsc-voice-btn"
        />
        <button type="submit" className="btn-solid fsc-search-btn"><Search size={16} /> {t("flights.search")}</button>
        <button type="button" className="fsc-clear" onClick={clearFilter}>{t("flights.clear")}</button>
      </form>

      <div className="chip-row">
        {TIME_CHIPS.map((chip) => (
          <button
            key={chip.key}
            className={`filter-chip ${activeChip === chip.key ? "active" : ""}`}
            onClick={() => setActiveChip(activeChip === chip.key ? null : chip.key)}
          >
            {t(`flights.${chip.key}`)}
          </button>
        ))}
      </div>

      {recentFlights.length > 0 && (
        <div className="recent-strip">
          <span className="recent-strip-label"><Clock3 size={14} /> {t("flights.recentlyViewed")}</span>
          {recentFlights.map((f) => (
            <button key={f.flightId} className="recent-chip" onClick={() => navigate(`/flights/${f.flightId}`)}>
              {f.flightNumber} · {f.source} → {f.destination}
            </button>
          ))}
        </div>
      )}

      <div className="results-header">
        <h3>{loading ? t("flights.searching") : `${visibleFlights.length} ${visibleFlights.length !== 1 ? t("flights.flightsFound") : t("flights.flightFound")}`}</h3>
        <div className="view-toggle">
          <button type="button" className={viewMode === "list" ? "active" : ""} onClick={() => setViewMode("list")} title={t("flights.listView")}><List size={16} /></button>
          <button type="button" className={viewMode === "grid" ? "active" : ""} onClick={() => setViewMode("grid")} title={t("flights.gridView")}><LayoutGrid size={16} /></button>
        </div>
      </div>

      {loading && <Loader label={t("flights.fetchingFlights")} />}
      {!loading && error && <div className="alert alert-error">{error}</div>}
      {!loading && !error && visibleFlights.length === 0 && (
        <EmptyState message={t("flights.noResults")} />
      )}

      <div className={viewMode === "grid" ? "flight-grid" : "flight-list"}>
        {!loading &&
          visibleFlights.map((f) => {
            const accent = ACCENTS[f.flightId % ACCENTS.length];
            return (
              <div className={`flight-ticket ${accent} ${viewMode === "grid" ? "flight-ticket-grid" : ""}`} key={f.flightId}>
                <div className="ft-thumb" style={{ backgroundImage: `url(${cityImage(f.destination)})` }}>
                  <span className="ft-thumb-pin"><MapPin size={11} /> {f.destination}</span>
                </div>

                <div className="ft-main">
                  <div className="ft-airline-row">
                    <AirlineLogo name={f.airlineName} size={26} />
                    <strong>{f.airlineName || t("flights.airline")}</strong>
                    <span className="ft-flightnum">{f.flightNumber}</span>
                  </div>

                  <div className="ft-timeline">
                    <div className="ft-point">
                      <span className="ft-time">{f.departureTime ? new Date(f.departureTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "--:--"}</span>
                      <span className="ft-city">{f.source}</span>
                    </div>
                    <div className="ft-line">
                      <span className="ft-duration">{f.duration || ""}</span>
                      <div className="ft-line-track"><span className="ft-plane">✈</span></div>
                    </div>
                    <div className="ft-point ft-point-end">
                      <span className="ft-time">{f.arrivalTime ? new Date(f.arrivalTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "--:--"}</span>
                      <span className="ft-city">{f.destination}</span>
                    </div>
                  </div>

                  <div className="ft-tags">
                    <span className={`badge badge-${(f.availableSeats ?? 0) > 0 ? "success" : "danger"}`}>
                      {(f.availableSeats ?? 0) > 0 ? `${f.availableSeats} ${t("flights.seatsLeft")}` : t("flights.soldOut")}
                    </span>
                    <EcoBadge source={f.source} destination={f.destination} duration={f.duration} />
                    <label className="compare-check">
                      <input type="checkbox" checked={compareIds.includes(f.flightId)} onChange={() => toggleCompare(f.flightId)} /> {t("flights.compare")}
                    </label>
                  </div>
                </div>

                <div className="ft-stub">
                  <button
                    className={`save-heart ${isSaved(f.flightId) ? "saved" : ""}`}
                    onClick={() => toggleSaved(f)}
                    title={isSaved(f.flightId) ? t("flights.removeFromSaved") : t("flights.saveFlight")}
                  >
                    <Heart size={17} fill={isSaved(f.flightId) ? "currentColor" : "none"} />
                  </button>
                  <span className="ft-price"><Money amount={f.price} /></span>
                  <span className="muted ft-price-sub">{t("flights.perPassenger")}</span>
                  <button
                    className="btn-solid ft-select-btn"
                    disabled={(f.availableSeats ?? 0) <= 0}
                    onClick={() => navigate(`/flights/${f.flightId}`)}
                  >
                    {t("flights.select")}
                  </button>
                </div>
              </div>
            );
          })}
      </div>

      {compareIds.length > 0 && (
        <div className="compare-bar">
          <span><Scale size={16} /> {compareIds.length} {compareIds.length > 1 ? t("flights.flightsSelected") : t("flights.flightSelected")}</span>
          <div>
            <button className="btn-outline btn-sm" onClick={() => setCompareIds([])}>{t("flights.clear")}</button>
            <button className="btn-solid btn-sm" disabled={compareIds.length < 2} onClick={() => setShowCompare(true)}>
              {t("flights.compareNow")}
            </button>
          </div>
        </div>
      )}

      {showCompare && (
        <Modal title={t("flights.flightComparison")} onClose={() => setShowCompare(false)} wide>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t("flights.attribute")}</th>
                  {compareFlights.map((f) => <th key={f.flightId}>{f.flightNumber}</th>)}
                </tr>
              </thead>
              <tbody>
                <tr><td>{t("flights.airline")}</td>{compareFlights.map((f) => <td key={f.flightId}>{f.airlineName}</td>)}</tr>
                <tr><td>{t("flights.route")}</td>{compareFlights.map((f) => <td key={f.flightId}>{f.source} → {f.destination}</td>)}</tr>
                <tr><td>{t("flights.departure")}</td>{compareFlights.map((f) => <td key={f.flightId}>{f.departureTime ? new Date(f.departureTime).toLocaleString() : "-"}</td>)}</tr>
                <tr><td>{t("flights.duration")}</td>{compareFlights.map((f) => <td key={f.flightId}>{f.duration}</td>)}</tr>
                <tr><td>{t("flights.price")}</td>{compareFlights.map((f) => <td key={f.flightId}><Money amount={f.price} /></td>)}</tr>
                <tr><td>{t("flights.seatsLeftLabel")}</td>{compareFlights.map((f) => <td key={f.flightId}>{f.availableSeats}</td>)}</tr>
                <tr>
                  <td>{t("flights.book")}</td>
                  {compareFlights.map((f) => (
                    <td key={f.flightId}>
                      <button className="btn-solid btn-sm" onClick={() => navigate(`/flights/${f.flightId}`)}>{t("flights.select")}</button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </Modal>
      )}
    </div>
  );
}