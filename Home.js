import { useEffect, useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { PlaneTakeoff, ShieldCheck, Ticket, LayoutList, Copy, Sparkles, Globe2, Building2, Users, RadioTower, BellRing, Leaf, Scale } from "lucide-react";
import { airportsApi, airlinesApi, flightsApi } from "../api/services";
import { bannerPhoto, destinationPhoto } from "../utils/images";
import { useCountdown } from "../utils/useCountdown";
import { useToast } from "../context/ToastContext";
import { useLanguage } from "../context/LanguageContext";
import AirlineLogo from "../components/AirlineLogo";
import Money from "../components/Money";
import VoiceSearchButton from "../components/VoiceSearchButton";

const TESTIMONIALS = [
  { name: "Ananya R.", role: "Frequent Flyer", seed: "ananya", quote: "Booking my flight took less than two minutes — seat selection and instant e-ticket made it effortless." },
  { name: "Marcus T.", role: "Business Traveler", seed: "marcus", quote: "The saved flights and price comparison features helped me pick the best deal in seconds." },
  { name: "Priya K.", role: "First-time User", seed: "priya", quote: "Loved the clean design and how easy it was to manage my booking afterward." },
  { name: "Daniel O.", role: "Family Vacationer", seed: "daniel", quote: "Booked for a family of four with different seats — smooth from start to finish." },
];

// Fixed future flash-sale end date for the promo countdown (decorative demo feature)
function getSaleEndDate() {
  const d = new Date();
  d.setDate(d.getDate() + 2);
  d.setHours(23, 59, 59, 0);
  return d;
}

export default function Home() {
  const [source, setSource] = useState("");
  const [destination, setDestination] = useState("");
  const [cities, setCities] = useState([]);
  const [airlines, setAirlines] = useState([]);
  const [flights, setFlights] = useState([]);
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { t } = useLanguage();
  const countdown = useCountdown(getSaleEndDate());

  useEffect(() => {
    airportsApi.getAll().then((res) => {
      const unique = [...new Map((res.data || []).map((a) => [a.city, a])).values()];
      setCities(unique);
    }).catch(() => setCities([]));

    airlinesApi.getAll().then((res) => setAirlines(res.data || [])).catch(() => setAirlines([]));

    flightsApi.getAll().then((res) => setFlights(res.data || [])).catch(() => setFlights([]));
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setTestimonialIndex((i) => (i + 1) % TESTIMONIALS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (source) params.set("source", source);
    if (destination) params.set("destination", destination);
    navigate(`/flights?${params.toString()}`);
  };

  const handleVoiceParsed = (parsed) => {
    const nextSource = parsed.matchedSource ? parsed.source : source;
    const nextDestination = parsed.matchedDestination ? parsed.destination : destination;
    setSource(nextSource);
    setDestination(nextDestination);

    if (parsed.matchedSource || parsed.matchedDestination) {
      const params = new URLSearchParams();
      if (nextSource) params.set("source", nextSource);
      if (nextDestination) params.set("destination", nextDestination);
      navigate(`/flights?${params.toString()}`);
    }
  };

  const handleCopyPromo = async () => {
    await navigator.clipboard.writeText("SKYBOOK10");
    showToast("Promo code SKYBOOK10 copied!");
  };

  const popularDestinations = cities.slice(0, 4);
  const activeTestimonial = TESTIMONIALS[testimonialIndex];

  // ---- Featured Routes: real flights, grouped by source→destination,
  // showing the lowest available fare per route (no mock data) ----
  const featuredRoutes = useMemo(() => {
    const byRoute = new Map();
    flights.forEach((f) => {
      if (!f.source || !f.destination) return;
      const key = `${f.source}__${f.destination}`;
      const existing = byRoute.get(key);
      if (!existing || Number(f.price) < Number(existing.price)) {
        byRoute.set(key, f);
      }
    });
    return [...byRoute.values()]
      .sort((a, b) => Number(a.price) - Number(b.price))
      .slice(0, 6);
  }, [flights]);

  // ---- Travel Statistics: computed from real counts, not invented figures ----
  const stats = useMemo(() => {
    const destinationSet = new Set(flights.map((f) => f.destination).filter(Boolean));
    return {
      totalFlights: flights.length,
      totalAirlines: airlines.length,
      totalDestinations: destinationSet.size || cities.length,
    };
  }, [flights, airlines, cities]);

  return (
    <div>
      <section
        className="hero"
        style={{
          backgroundImage: `linear-gradient(135deg, rgba(11,36,71,0.88), rgba(124,92,255,0.7)), url(${bannerPhoto("skybook-hero-clouds")})`,
        }}
      >
        <div className="hero-content">
          <h1>{t("home.heroTitle")}</h1>
          <p>{t("home.heroSubtitle")}</p>

          <form className="search-card" onSubmit={handleSearch}>
            <div className="search-field">
              <label>{t("home.fromCity")}</label>
              <input
                list="city-options"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder={t("home.fromPlaceholder")}
              />
            </div>
            <div className="search-field">
              <label>{t("home.toCity")}</label>
              <input
                list="city-options"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder={t("home.toPlaceholder")}
              />
            </div>
            <datalist id="city-options">
              {cities.map((c) => <option key={c.airportId} value={c.city} />)}
            </datalist>
            <VoiceSearchButton
              cityNames={cities.map((c) => c.city)}
              onParsed={handleVoiceParsed}
            />
            <button type="submit" className="btn-solid search-btn">{t("home.searchFlights")}</button>
          </form>
        </div>
      </section>

      <section className="page-container" style={{ paddingTop: 30 }}>
        <div className="promo-banner">
          <div className="promo-banner-text">
            <span className="promo-tag"><Sparkles size={14} /> {t("home.flashSale")}</span>
            <h3>{t("home.promoTitle")}</h3>
            <p className="muted">{t("home.promoSubtitle")}</p>
          </div>
          <div className="promo-code-box" onClick={handleCopyPromo} title="Click to copy">
            <span>SKYBOOK10</span>
            <Copy size={16} />
          </div>
          <div className="promo-countdown">
            <div><strong>{String(countdown.hours).padStart(2, "0")}</strong><span>{t("home.hrs")}</span></div>
            <div><strong>{String(countdown.minutes).padStart(2, "0")}</strong><span>{t("home.min")}</span></div>
            <div><strong>{String(countdown.seconds).padStart(2, "0")}</strong><span>{t("home.sec")}</span></div>
          </div>
        </div>

        <div className="feature-strip">
          <Link to="/flight-status" className="feature-strip-card">
            <span className="feature-strip-icon" style={{ background: "linear-gradient(135deg, var(--blue), var(--purple))" }}>
              <RadioTower size={18} />
            </span>
            <div>
              <h4>{t("home.liveStatusTitle")}</h4>
              <p>{t("home.liveStatusDesc")}</p>
            </div>
          </Link>
          <Link to="/price-alerts" className="feature-strip-card">
            <span className="feature-strip-icon" style={{ background: "linear-gradient(135deg, var(--gold), var(--orange))" }}>
              <BellRing size={18} />
            </span>
            <div>
              <h4>{t("home.priceAlertsTitle")}</h4>
              <p>{t("home.priceAlertsDesc")}</p>
            </div>
          </Link>
          <Link to="/flights" className="feature-strip-card">
            <span className="feature-strip-icon" style={{ background: "linear-gradient(135deg, var(--teal), var(--blue))" }}>
              <Scale size={18} />
            </span>
            <div>
              <h4>{t("home.compareTitle")}</h4>
              <p>{t("home.compareDesc")}</p>
            </div>
          </Link>
          <Link to="/flights" className="feature-strip-card">
            <span className="feature-strip-icon" style={{ background: "linear-gradient(135deg, var(--success), var(--teal))" }}>
              <Leaf size={18} />
            </span>
            <div>
              <h4>{t("home.ecoTitle")}</h4>
              <p>{t("home.ecoDesc")}</p>
            </div>
          </Link>
        </div>
      </section>

      <section className="features">
        <div className="feature-card feature-card-1">
          <span className="feature-icon"><PlaneTakeoff size={26} /></span>
          <h3>{t("home.wideNetworkTitle")}</h3>
          <p>{t("home.wideNetworkDesc")}</p>
        </div>
        <div className="feature-card feature-card-2">
          <span className="feature-icon"><ShieldCheck size={26} /></span>
          <h3>{t("home.securePaymentsTitle")}</h3>
          <p>{t("home.securePaymentsDesc")}</p>
        </div>
        <div className="feature-card feature-card-3">
          <span className="feature-icon"><Ticket size={26} /></span>
          <h3>{t("home.instantTicketsTitle")}</h3>
          <p>{t("home.instantTicketsDesc")}</p>
        </div>
        <div className="feature-card feature-card-4">
          <span className="feature-icon"><LayoutList size={26} /></span>
          <h3>{t("home.manageBookingsTitle")}</h3>
          <p>{t("home.manageBookingsDesc")}</p>
        </div>
      </section>

      <section className="page-container stats-strip" style={{ paddingTop: 0 }}>
        <div className="stat-mini"><PlaneTakeoff size={22} /><strong>{stats.totalFlights}+</strong><span>{t("home.flightsListed")}</span></div>
        <div className="stat-mini"><Building2 size={22} /><strong>{stats.totalAirlines}+</strong><span>{t("home.partnerAirlines")}</span></div>
        <div className="stat-mini"><Globe2 size={22} /><strong>{stats.totalDestinations}+</strong><span>{t("home.destinations")}</span></div>
        <div className="stat-mini"><Users size={22} /><strong>24/7</strong><span>{t("home.support")}</span></div>
      </section>

      {popularDestinations.length > 0 && (
        <section className="page-container" style={{ paddingTop: 0 }}>
          <h2 className="page-title gradient-text">{t("home.popularDestinations")}</h2>
          <div className="destination-grid">
            {popularDestinations.map((c) => (
              <button
                key={c.airportId}
                className="destination-card"
                onClick={() => navigate(`/flights?destination=${encodeURIComponent(c.city)}`)}
                style={{ backgroundImage: `url(${destinationPhoto(c.city)})` }}
              >
                <span className="destination-overlay">
                  <strong>{c.city}</strong>
                  <span className="muted-light">{c.country}</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {featuredRoutes.length > 0 && (
        <section className="page-container" style={{ paddingTop: 0 }}>
          <h2 className="page-title gradient-text">{t("home.featuredRoutes")}</h2>
          <div className="destination-grid">
            {featuredRoutes.map((f) => (
              <button
                key={f.flightId}
                className="destination-card"
                onClick={() => navigate(`/flights?source=${encodeURIComponent(f.source)}&destination=${encodeURIComponent(f.destination)}`)}
                style={{ backgroundImage: `url(${destinationPhoto(f.destination)})` }}
              >
                <span className="destination-overlay">
                  <strong>{f.source} → {f.destination}</strong>
                  <span className="muted-light">{t("home.from")} <Money amount={f.price} /> · {f.airlineName}</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {airlines.length > 0 && (
        <section className="page-container" style={{ paddingTop: 0 }}>
          <h2 className="page-title gradient-text">{t("home.partnerAirlinesTitle")}</h2>
          <div className="airline-strip">
            {airlines.map((a) => (
              <div className="airline-strip-item" key={a.airlineId}>
                <AirlineLogo name={a.airlineName} logoUrl={a.logo} size={46} />
                <span>{a.airlineName}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="page-container" style={{ paddingTop: 0 }}>
        <h2 className="page-title gradient-text">{t("home.travelersSay")}</h2>
        <div className="testimonial-card">
          <img
            className="testimonial-avatar"
            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${activeTestimonial.seed}`}
            alt={activeTestimonial.name}
          />
          <p className="testimonial-quote">"{activeTestimonial.quote}"</p>
          <strong>{activeTestimonial.name}</strong>
          <span className="muted">{activeTestimonial.role}</span>
          <div className="testimonial-dots">
            {TESTIMONIALS.map((_, i) => (
              <button
                key={i}
                className={`testimonial-dot ${i === testimonialIndex ? "active" : ""}`}
                onClick={() => setTestimonialIndex(i)}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="page-container" style={{ paddingTop: 0 }}>
        <div className="home-cta">
          <h2>{t("home.ctaTitle")}</h2>
          <p>{t("home.ctaSubtitle")}</p>
          <button className="btn-solid" onClick={() => navigate("/flights")}>{t("home.searchFlights")}</button>
        </div>
      </section>
    </div>
  );
}
