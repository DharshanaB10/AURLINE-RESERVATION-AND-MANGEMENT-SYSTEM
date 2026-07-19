import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  flightsApi, bookingsApi, passengersApi, paymentsApi, ticketsApi, seatsApi, waitlistApi,
} from "../api/services";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { usePreferences } from "../context/PreferencesContext";
import { useLanguage } from "../context/LanguageContext";
import AirlineLogo from "../components/AirlineLogo";
import Money from "../components/Money";
import Confetti from "../components/Confetti";
import Loader from "../components/Loader";
import PremiumSeatCard from "../components/PremiumSeatCard";
import SecurePaymentPanel from "../components/SecurePaymentPanel";
import RouteMap from "../components/RouteMap";
import EcoBadge from "../components/EcoBadge";
import FareEstimator from "../components/FareEstimator";
import { useCountdown } from "../utils/useCountdown";

function HoldTimerBanner({ deadline, onExpire, t }) {
  const { minutes, seconds, expired } = useCountdown(deadline);
  useEffect(() => {
    if (expired) onExpire();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expired]);
  if (!deadline || expired) return null;
  const low = minutes < 2;
  return (
    <div className={`hold-timer-banner ${low ? "low" : ""}`}>
      {t("flightDetails.holdPrefix")}{" "}
      <strong>{String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}</strong>{" "}
      {t("flightDetails.holdSuffix")}
    </div>
  );
}

const emptyPassenger = () => ({
  firstName: "",
  lastName: "",
  gender: "Male",
  dob: "",
  age: "",
  passportNumber: "",
  nationality: "",
  saveForLater: false,
});

function calcAge(dobStr) {
  if (!dobStr) return "";
  const dob = new Date(dobStr);
  if (Number.isNaN(dob.getTime())) return "";
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
  return age >= 0 ? age : "";
}

const PASSPORT_RE = /^[A-Za-z][A-Za-z0-9]{5,8}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[0-9]{10}$/;

function validatePassengers(passengers, t) {
  for (let i = 0; i < passengers.length; i++) {
    const p = passengers[i];
    if (!p.dob) return t("flightDetails.passengerDobRequired", { n: i + 1 });
    if (new Date(p.dob) > new Date()) return t("flightDetails.passengerDobFuture", { n: i + 1 });
    if (!PASSPORT_RE.test(p.passportNumber)) {
      return t("flightDetails.passengerPassportInvalid", { n: i + 1 });
    }
  }
  return "";
}

export default function FlightDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { recordView, savedPassengers, addSavedPassenger } = usePreferences();
  const { t } = useLanguage();

  const [flight, setFlight] = useState(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(1); // 1 passengers, 2 seats, 3 payment, 4 confirmation
  const [travelDate, setTravelDate] = useState("");
  const [passengers, setPassengers] = useState([emptyPassenger()]);
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Credit Card");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState(null);

  const [seats, setSeats] = useState([]);
  const [seatsLoading, setSeatsLoading] = useState(false);
  const [selectedSeats, setSelectedSeats] = useState([]); // array of seatId

  // ---- Reservation hold timer (client-side; backend lock is best-effort,
  // see BACKEND_CHANGES_NEEDED.md) ----
  const [holdDeadline, setHoldDeadline] = useState(null);
  const heldSeatIdsRef = useRef([]);

  // ---- Duplicate booking / waitlist ----
  const [checkingDuplicate, setCheckingDuplicate] = useState(false);
  const [waitlistJoined, setWaitlistJoined] = useState(false);
  const [waitlistSubmitting, setWaitlistSubmitting] = useState(false);
  const [waitlistMessage, setWaitlistMessage] = useState("");

  const isSoldOut = (flight?.availableSeats ?? 1) <= 0;

  useEffect(() => {
    if (user?.email) setContactEmail((prev) => prev || user.email);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
    flightsApi
      .getById(id)
      .then((res) => {
        setFlight(res.data);
        recordView(res.data);
      })
      .catch(() => setError(t("flightDetails.notFound")))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const updatePassenger = (index, field, value) => {
    setPassengers((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      if (field === "dob") copy[index].age = calcAge(value);
      return copy;
    });
  };

  const addPassenger = () => setPassengers((p) => [...p, emptyPassenger()]);
  const removePassenger = (index) =>
    setPassengers((p) => p.filter((_, i) => i !== index));

  // ---- Autofill from a saved passenger profile (Profile → Saved Passengers) ----
  const applySavedPassenger = (index, savedId) => {
    const saved = savedPassengers.find((p) => p.id === savedId);
    if (!saved) return;
    setPassengers((prev) => {
      const copy = [...prev];
      copy[index] = {
        ...copy[index],
        firstName: saved.firstName,
        lastName: saved.lastName,
        gender: saved.gender,
        dob: saved.dob,
        age: calcAge(saved.dob),
        passportNumber: saved.passportNumber,
        nationality: saved.nationality,
      };
      return copy;
    });
  };

  const goToSeats = async (e) => {
    e.preventDefault();
    if (!travelDate) {
      setError(t("flightDetails.pleaseSelectDate"));
      return;
    }
    const passengerError = validatePassengers(passengers, t);
    if (passengerError) {
      setError(passengerError);
      return;
    }
    if (!EMAIL_RE.test(contactEmail)) {
      setError(t("flightDetails.invalidEmail"));
      return;
    }
    if (!PHONE_RE.test(contactPhone)) {
      setError(t("flightDetails.invalidPhone"));
      return;
    }
    setError("");

    // ---- Duplicate booking detection ----
    // Uses the existing GET /Bookings/user/{userId} endpoint. This is a
    // client-side safeguard only; the same rule should also be enforced
    // server-side (see BACKEND_CHANGES_NEEDED.md).
    if (user) {
      setCheckingDuplicate(true);
      try {
        const existing = await bookingsApi.getByUser(user.userId);
        const clash = (existing.data || []).find(
          (b) =>
            Number(b.flightId) === Number(id) &&
            b.travelDate === travelDate &&
            b.bookingStatus !== "Cancelled"
        );
        if (clash) {
          setCheckingDuplicate(false);
          setError(
            t("flightDetails.duplicateBooking", { bookingId: clash.bookingId, date: travelDate })
          );
          return;
        }
      } catch {
        // If the check itself fails, don't block booking — just skip the safeguard.
      }
      setCheckingDuplicate(false);
    }

    setSelectedSeats([]);
    setSeatsLoading(true);
    try {
      const res = await seatsApi.getByFlight(id);
      setSeats(res.data || []);
    } catch {
      // fall back to available-only if the full flight seat list isn't supported
      try {
        const res2 = await seatsApi.getAvailable(id);
        setSeats(res2.data || []);
      } catch {
        setSeats([]);
      }
    } finally {
      setSeatsLoading(false);
      setStep(2);
      // Start a 10-minute hold window covering seat selection + payment.
      const deadline = new Date();
      deadline.setMinutes(deadline.getMinutes() + 10);
      setHoldDeadline(deadline);
    }
  };

  const releaseAllHeldSeats = () => {
    heldSeatIdsRef.current.forEach((seatId) => {
      seatsApi.release(seatId, user?.userId).catch(() => {});
    });
    heldSeatIdsRef.current = [];
  };

  const handleHoldExpire = () => {
    releaseAllHeldSeats();
    setSelectedSeats([]);
    setHoldDeadline(null);
    setStep(1);
    showToast(t("flightDetails.holdExpired"), "error");
  };

  // Release any locked seats if the user navigates away mid-booking.
  useEffect(() => {
    return () => releaseAllHeldSeats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleJoinWaitlist = async () => {
    if (!user) {
      navigate("/login");
      return;
    }
    setWaitlistSubmitting(true);
    setWaitlistMessage("");
    try {
      await waitlistApi.join({
        userId: user.userId,
        flightId: Number(id),
        travelDate,
        seatsRequested: passengers.length,
      });
      setWaitlistJoined(true);
      showToast(t("flightDetails.addedToWaitlist"));
    } catch {
      setWaitlistMessage(
        t("flightDetails.waitlistUnavailable")
      );
    } finally {
      setWaitlistSubmitting(false);
    }
  };

  const toggleSeat = (seat) => {
    setSelectedSeats((prev) => {
      const already = prev.includes(seat.seatId);
      if (already) {
        seatsApi.release(seat.seatId, user?.userId).catch(() => {});
        heldSeatIdsRef.current = heldSeatIdsRef.current.filter((sid) => sid !== seat.seatId);
        return prev.filter((id) => id !== seat.seatId);
      }
      if (prev.length >= passengers.length) {
        showToast(t("flightDetails.onlyNeedSeats", { count: passengers.length }), "error");
        return prev;
      }
      // Best-effort server lock — degrades silently if the endpoint doesn't
      // exist yet (see BACKEND_CHANGES_NEEDED.md). The client-side hold
      // timer keeps working regardless.
      seatsApi
        .lock(seat.seatId, user?.userId)
        .then(() => { heldSeatIdsRef.current.push(seat.seatId); })
        .catch(() => {});
      return [...prev, seat.seatId];
    });
  };

  const goToPayment = () => setStep(3);

  const totalAmount = flight ? Number(flight.price) * passengers.length : 0;

  const handleConfirmBooking = async () => {
    if (!user) {
      navigate("/login");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const bookingRes = await bookingsApi.create({
        userId: user.userId,
        flightId: Number(id),
        travelDate,
        totalAmount,
        // Optional contact fields — ignored by the current API if the
        // Bookings model doesn't have these columns yet. See
        // BACKEND_CHANGES_NEEDED.md to persist them.
        contactEmail,
        contactPhone,
      });
      const bookingId = bookingRes.data.bookingId;

      for (const p of passengers) {
        await passengersApi.create({
          bookingId,
          firstName: p.firstName,
          lastName: p.lastName,
          gender: p.gender,
          age: Number(p.age),
          dob: p.dob,
          passportNumber: p.passportNumber,
          nationality: p.nationality,
        });
        if (p.saveForLater) {
          addSavedPassenger({
            firstName: p.firstName,
            lastName: p.lastName,
            gender: p.gender,
            dob: p.dob,
            passportNumber: p.passportNumber,
            nationality: p.nationality,
          });
        }
      }

      // Mark any selected seats as booked (best-effort - seat map is optional)
      for (const seatId of selectedSeats) {
        try {
          await seatsApi.update(seatId, { seatStatus: "Booked" });
        } catch {
          // non-critical - ignore individual seat update failures
        }
      }

      const paymentRes = await paymentsApi.create({
        bookingId,
        paymentMethod,
        amount: totalAmount,
      });

      const ticketNumbers = [];
      for (const p of passengers) {
        const ticketRes = await ticketsApi.create({
          bookingId,
          passengerName: `${p.firstName} ${p.lastName}`,
        });
        ticketNumbers.push(ticketRes.data.ticketNumber);
      }

      heldSeatIdsRef.current = []; // seats are now booked, not just held
      setHoldDeadline(null);
      setConfirmation({
        bookingId,
        transactionId: paymentRes.data.transactionId,
        ticketNumbers,
      });
      setStep(4);
      showToast(t("flightDetails.bookingConfirmedToast"));
    } catch (err) {
      setError(err?.response?.data?.message || t("flightDetails.bookingFailed"));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader label={t("flightDetails.loadingDetails")} />;
  if (error && !flight) return <div className="page-container"><div className="alert alert-error">{error}</div></div>;
  if (!flight) return null;

  return (
    <div className="page-container narrow">
      <div className="booking-flight-summary">
        <div className="flight-airline" style={{ marginBottom: 10 }}>
          <AirlineLogo name={flight.airlineName} size={44} />
          <div>
            <h2 style={{ margin: 0 }}>{flight.airlineName} — {flight.flightNumber}</h2>
          </div>
        </div>
        <div className="route-row">
          <span>{flight.source}</span>
          <span>→</span>
          <span>{flight.destination}</span>
        </div>
        <div className="muted">
          {t("flightDetails.departs")} {flight.departureTime && new Date(flight.departureTime).toLocaleString()} • {t("flightDetails.duration")} {flight.duration}
        </div>
        <div className="flight-price-big"><Money amount={flight.price} /> <span className="muted">{t("flightDetails.perPassenger")}</span></div>
        <div style={{ marginTop: 8 }}>
          <EcoBadge source={flight.source} destination={flight.destination} duration={flight.duration} size="lg" />
        </div>
      </div>

      <RouteMap
        source={flight.source}
        destination={flight.destination}
        duration={flight.duration}
        flightNumber={flight.flightNumber}
      />

      <FareEstimator basePrice={Number(flight.price) || 0} passengerCount={passengers.length || 1} />

      <div className="steps-indicator">
        <span className={step >= 1 ? "step active" : "step"}>1. {t("flightDetails.stepPassengers")}</span>
        <span className={step >= 2 ? "step active" : "step"}>2. {t("flightDetails.stepSeats")}</span>
        <span className={step >= 3 ? "step active" : "step"}>3. {t("flightDetails.stepPayment")}</span>
        <span className={step >= 4 ? "step active" : "step"}>4. {t("flightDetails.stepConfirmation")}</span>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {step === 1 && isSoldOut && (
        <div className="card-panel waitlist-card">
          <h3>{t("flightDetails.fullyBookedTitle")}</h3>
          <p className="muted">
            {t("flightDetails.fullyBookedDesc", { flightNumber: flight.flightNumber })}
          </p>
          {!waitlistJoined ? (
            <>
              <label>{t("flightDetails.travelDate")}</label>
              <input type="date" required value={travelDate} onChange={(e) => setTravelDate(e.target.value)} />
              <button className="btn-solid full-width" disabled={!travelDate || waitlistSubmitting} onClick={handleJoinWaitlist}>
                {waitlistSubmitting ? t("flightDetails.joiningWaitlist") : t("flightDetails.joinWaitlist")}
              </button>
              {waitlistMessage && <p className="muted" style={{ marginTop: 10 }}>{waitlistMessage}</p>}
            </>
          ) : (
            <div className="alert alert-success">{t("flightDetails.onWaitlist")}</div>
          )}
        </div>
      )}

      {step === 1 && !isSoldOut && (
        <form className="card-panel" onSubmit={goToSeats}>
          <label>{t("flightDetails.travelDate")}</label>
          <input
            type="date"
            required
            value={travelDate}
            onChange={(e) => setTravelDate(e.target.value)}
          />

          {passengers.map((p, i) => (
            <div className="passenger-block" key={i}>
              <div className="passenger-block-header">
                <h4>{t("flightDetails.passenger")} {i + 1}</h4>
                {passengers.length > 1 && (
                  <button type="button" className="link-danger" onClick={() => removePassenger(i)}>
                    {t("flightDetails.remove")}
                  </button>
                )}
              </div>

              {savedPassengers.length > 0 && (
                <div className="form-field" style={{ marginBottom: 10 }}>
                  <label>{t("flightDetails.autofillLabel")}</label>
                  <select value="" onChange={(e) => applySavedPassenger(i, e.target.value)}>
                    <option value="">{t("flightDetails.selectSavedPassenger")}</option>
                    {savedPassengers.map((sp) => (
                      <option key={sp.id} value={sp.id}>{sp.firstName} {sp.lastName}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="form-row">
                <div>
                  <label>{t("flightDetails.firstName")}</label>
                  <input required value={p.firstName} onChange={(e) => updatePassenger(i, "firstName", e.target.value)} />
                </div>
                <div>
                  <label>{t("flightDetails.lastName")}</label>
                  <input required value={p.lastName} onChange={(e) => updatePassenger(i, "lastName", e.target.value)} />
                </div>
              </div>
              <div className="form-row">
                <div>
                  <label>{t("flightDetails.gender")}</label>
                  <select value={p.gender} onChange={(e) => updatePassenger(i, "gender", e.target.value)}>
                    <option>{t("flightDetails.male")}</option>
                    <option>{t("flightDetails.female")}</option>
                    <option>{t("flightDetails.other")}</option>
                  </select>
                </div>
                <div>
                  <label>{t("flightDetails.dob")}</label>
                  <input
                    type="date"
                    required
                    max={new Date().toISOString().slice(0, 10)}
                    value={p.dob}
                    onChange={(e) => updatePassenger(i, "dob", e.target.value)}
                  />
                  {p.age !== "" && <span className="muted" style={{ fontSize: "0.8rem" }}>{t("flightDetails.age")}: {p.age}</span>}
                </div>
              </div>
              <div className="form-row">
                <div>
                  <label>{t("flightDetails.passportNumber")}</label>
                  <input
                    required
                    placeholder={t("flightDetails.passportPlaceholder")}
                    value={p.passportNumber}
                    onChange={(e) => updatePassenger(i, "passportNumber", e.target.value.toUpperCase())}
                  />
                </div>
                <div>
                  <label>{t("flightDetails.nationality")}</label>
                  <input required value={p.nationality} onChange={(e) => updatePassenger(i, "nationality", e.target.value)} />
                </div>
              </div>
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={p.saveForLater}
                  onChange={(e) => updatePassenger(i, "saveForLater", e.target.checked)}
                />
                {t("flightDetails.saveForLater")}
              </label>
            </div>
          ))}

          <button type="button" className="btn-outline" onClick={addPassenger}>{t("flightDetails.addPassenger")}</button>

          <div className="passenger-block">
            <h4>{t("flightDetails.contactDetails")}</h4>
            <p className="muted" style={{ marginTop: -6 }}>{t("flightDetails.contactDetailsDesc")}</p>
            <div className="form-row">
              <div>
                <label>{t("flightDetails.contactEmail")}</label>
                <input
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                />
              </div>
              <div>
                <label>{t("flightDetails.contactPhone")}</label>
                <input
                  type="tel"
                  required
                  placeholder={t("flightDetails.phonePlaceholder")}
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value.replace(/[^0-9]/g, ""))}
                  maxLength={10}
                />
              </div>
            </div>
          </div>

          <div className="booking-total">
            {t("flightDetails.total")}: <strong><Money amount={totalAmount} /></strong> ({passengers.length} {passengers.length > 1 ? t("flightDetails.passengerPlural") : t("flightDetails.passengerSingular")})
          </div>

          <button className="btn-solid full-width" type="submit" disabled={checkingDuplicate}>
            {checkingDuplicate ? t("flightDetails.checkingAvailability") : t("flightDetails.continueToSeats")}
          </button>
        </form>
      )}

      {step === 2 && (
        <div>
          <HoldTimerBanner deadline={holdDeadline} onExpire={handleHoldExpire} t={t} />

          {seatsLoading && <div className="card-panel"><Loader label={t("flightDetails.loadingSeatMap")} /></div>}

          {!seatsLoading && seats.length === 0 && (
            <div className="card-panel">
              <p className="muted">{t("flightDetails.noSeatMap")}</p>
              <div className="button-row" style={{ marginTop: 16 }}>
                <button className="btn-outline" onClick={() => setStep(1)}>{t("flightDetails.back")}</button>
                <button className="btn-solid" onClick={goToPayment}>{t("flightDetails.continueToPayment")}</button>
              </div>
            </div>
          )}

          {!seatsLoading && seats.length > 0 && (
            <PremiumSeatCard
              flight={flight}
              seats={seats}
              selectedSeats={selectedSeats}
              maxSeats={passengers.length}
              onToggle={toggleSeat}
              onBack={() => setStep(1)}
              onContinue={goToPayment}
            />
          )}
        </div>
      )}

      {step === 3 && (
        <div className="card-panel">
          <HoldTimerBanner deadline={holdDeadline} onExpire={handleHoldExpire} t={t} />
          <SecurePaymentPanel
            paymentMethod={paymentMethod}
            onMethodChange={setPaymentMethod}
            amount={totalAmount}
            selectedSeatLabel={
              selectedSeats.length > 0
                ? seats.filter((s) => selectedSeats.includes(s.seatId)).map((s) => s.seatNumber).join(", ")
                : ""
            }
            submitting={submitting}
            onBack={() => setStep(2)}
            onConfirm={handleConfirmBooking}
          />
        </div>
      )}

      {step === 4 && confirmation && (
        <div className="card-panel confirmation-panel confetti-host">
          <Confetti />
          <h3>{t("flightDetails.bookingConfirmed")}</h3>
          <p>{t("flightDetails.bookingIdLabel")}: <strong>#{confirmation.bookingId}</strong></p>
          <p>{t("flightDetails.transactionIdLabel")}: <strong>{confirmation.transactionId}</strong></p>
          <p>{t("flightDetails.ticketNumbersLabel")}: <strong>{confirmation.ticketNumbers.join(", ")}</strong></p>
          <div className="button-row" style={{ justifyContent: "center" }}>
            <button className="btn-outline" onClick={() => navigate(`/ticket/${confirmation.bookingId}`)}>
              {t("flightDetails.viewPrintTicket")}
            </button>
            <button className="btn-solid" onClick={() => navigate("/my-bookings")}>
              {t("flightDetails.viewMyBookings")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
