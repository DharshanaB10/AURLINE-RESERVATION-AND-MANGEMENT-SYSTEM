import { useEffect, useMemo, useState } from "react";
import { NavLink } from "react-router-dom";
import { usersApi, bookingsApi } from "../api/services";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { usePreferences } from "../context/PreferencesContext";
import { useLanguage } from "../context/LanguageContext";
import Money from "../components/Money";
import Loader from "../components/Loader";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import EmailNotifications from "../components/EmailNotifications";
import "../pages/Profile.css";

import {
  Plane,
  Phone,
  Mail,
  Award,
  MapPin,
  Star,
  Camera,
  Route,
  Repeat,
  IdCard,
  Trash2,
  Pencil,
  Gift,
} from "lucide-react";

const TIERS = [
  { key: "Bronze", min: 0, color: "#CD7F32", icon: "🥉" },
  { key: "Silver", min: 20000, color: "#C0C0C0", icon: "🥈" },
  { key: "Gold", min: 50000, color: "#FFD700", icon: "🥇" },
  { key: "Platinum", min: 100000, color: "#8A2BE2", icon: "💎" }
];

function getTierInfo(totalSpent) {
  let current = TIERS[0];
  let next = TIERS[1];

  for (let i = 0; i < TIERS.length; i++) {
    if (totalSpent >= TIERS[i].min) {
      current = TIERS[i];
      next = TIERS[i + 1] || null;
    }
  }

  const progress = next
    ? Math.min(
        100,
        ((totalSpent - current.min) /
          (next.min - current.min)) *
          100
      )
    : 100;

  return {
    current,
    next,
    progress
  };
}

const emptyPassengerForm = () => ({
  firstName: "",
  lastName: "",
  gender: "Male",
  dob: "",
  passportNumber: "",
  nationality: "",
});

const PASSPORT_RE = /^[A-Za-z][A-Za-z0-9]{5,8}$/;

export default function Profile() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { t } = useLanguage();
  const {
    savedPassengers, addSavedPassenger, updateSavedPassenger, removeSavedPassenger,
  } = usePreferences();

  const [form, setForm] = useState(null);
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [passengerModal, setPassengerModal] = useState(false);
  const [editingPassengerId, setEditingPassengerId] = useState(null);
  const [passengerForm, setPassengerForm] = useState(emptyPassengerForm());
  const [passengerError, setPassengerError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {

    usersApi
      .getById(user.userId)
      .then((res) => {
        setForm(res.data);
      })
      .finally(() => {
        setLoading(false);
      });

    bookingsApi
      .getByUser(user.userId)
      .then((res) => {

        const bookings = res.data || [];
        setBookings(bookings);

        const today = new Date();

        const confirmed = bookings.filter(
          b => b.bookingStatus !== "Cancelled"
        );

        const upcoming = confirmed.filter(
          b => new Date(b.travelDate) >= today
        );

        const totalSpent = confirmed.reduce(
          (sum, b) => sum + Number(b.totalAmount || 0),
          0
        );

        setStats({
          totalTrips: bookings.length,
          upcomingTrips: upcoming.length,
          totalSpent,
          points: Math.floor(totalSpent / 100)
        });

      })
      .catch(() => setStats(null));

  }, [user]);

  // ---- Real "favorite route" / "top destination" stats derived from the
  // user's actual bookings (no mock data) ----
  const travelInsights = useMemo(() => {
    const active = bookings.filter((b) => b.bookingStatus !== "Cancelled");
    if (active.length === 0) return null;

    const destCounts = {};
    const routeCounts = {};
    active.forEach((b) => {
      if (b.destination) destCounts[b.destination] = (destCounts[b.destination] || 0) + 1;
      const route = b.source && b.destination ? `${b.source} → ${b.destination}` : null;
      if (route) routeCounts[route] = (routeCounts[route] || 0) + 1;
    });

    const topEntry = (obj) => {
      const entries = Object.entries(obj);
      if (entries.length === 0) return null;
      return entries.sort((a, b) => b[1] - a[1])[0];
    };

    const topDestination = topEntry(destCounts);
    const topRoute = topEntry(routeCounts);
    const distinctDestinations = Object.keys(destCounts).length;
    const avgSpend = active.reduce((s, b) => s + Number(b.totalAmount || 0), 0) / active.length;

    return { topDestination, topRoute, distinctDestinations, avgSpend };
  }, [bookings]);

  const openAddPassenger = () => {
    setEditingPassengerId(null);
    setPassengerForm(emptyPassengerForm());
    setPassengerError("");
    setPassengerModal(true);
  };

  const openEditPassenger = (p) => {
    setEditingPassengerId(p.id);
    setPassengerForm({ ...p });
    setPassengerError("");
    setPassengerModal(true);
  };

  const handlePassengerFieldChange = (field, value) => {
    setPassengerForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSavePassenger = (e) => {
    e.preventDefault();
    if (!PASSPORT_RE.test(passengerForm.passportNumber)) {
      setPassengerError(t("profile.invalidPassport"));
      return;
    }
    if (!passengerForm.dob || new Date(passengerForm.dob) > new Date()) {
      setPassengerError(t("profile.invalidDob"));
      return;
    }
    if (editingPassengerId) {
      updateSavedPassenger(editingPassengerId, passengerForm);
      showToast(t("profile.passengerUpdated"));
    } else {
      addSavedPassenger(passengerForm);
      showToast(t("profile.passengerSaved"));
    }
    setPassengerModal(false);
  };

  const handleChange = (e) => {

    setForm({
      ...form,
      [e.target.name]: e.target.value
    });

  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    setSaving(true);

    try {

      await usersApi.update(user.userId, {

        firstName: form.firstName,

        lastName: form.lastName,

        phone: form.phone

      });

      showToast(t("profile.profileUpdated"));

    } catch {

      showToast(
        t("profile.updateFailed"),
        "error"
      );

    } finally {

      setSaving(false);

    }

  };

  if (loading || !form) {
    return <Loader label={t("profile.loadingProfile")} />;
  }

  const tierInfo = stats
    ? getTierInfo(stats.totalSpent)
    : null;

  return (
    <div className="profile-page">

  {/* ================= HERO ================= */}

  <div
    className="profile-hero"
    style={{
      backgroundImage:
        "linear-gradient(rgba(0,70,180,.65),rgba(0,120,255,.55)),url('https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1600&q=80')"
    }}
  >
    <div className="hero-overlay">

      <div className="profile-card">

        <div className="avatar-wrapper">

          <img
            className="profile-avatar"
            src={`https://ui-avatars.com/api/?name=${form.firstName}+${form.lastName}&background=0B66FF&color=fff&size=220`}
            alt="Profile"
          />

          <button className="camera-btn">

            <Camera size={18} />

          </button>

        </div>

        <div className="profile-details">

          <h1>

            {form.firstName} {form.lastName}

          </h1>

          <p>

            <Mail size={16} />

            {form.email}

          </p>

          <p>

            <Phone size={16} />

            {form.phone}

          </p>

          <span className="role-badge">

            <Plane size={15} />

            {form.role}

          </span>

        </div>

      </div>

    </div>

  </div>

  <div className="profile-content">

    {/* ================= STATS ================= */}

    {stats && (

      <div className="stats-grid">

        <div className="stat-box blue">

          <Plane size={35} />

          <h2>{stats.totalTrips}</h2>

          <span>{t("profile.totalTrips")}</span>

        </div>

        <div className="stat-box green">

          <MapPin size={35} />

          <h2>{stats.upcomingTrips}</h2>

          <span>{t("profile.upcoming")}</span>

        </div>

        <div className="stat-box orange">

          <Money amount={stats.totalSpent} />

          <span>{t("profile.totalSpent")}</span>

        </div>

        <div className="stat-box purple">

          <Star size={35} />

          <h2>{stats.points}</h2>

          <span>{t("profile.loyaltyPoints")}</span>

        </div>

      </div>

    )}

    {/* ================= LOYALTY CARD ================= */}

    {tierInfo && (

      <div
        className="loyalty-card"
        style={{
          borderColor: tierInfo.current.color
        }}
      >

        <div className="loyalty-left">

          <Award
            size={55}
            color={tierInfo.current.color}
          />

          <div>

            <h2
              style={{
                color: tierInfo.current.color
              }}
            >
              {tierInfo.current.icon}

              {" "}

              {tierInfo.current.key} {t("profile.memberSuffix")}

            </h2>

            <p>

              {stats.points.toLocaleString()} {t("profile.points")}

            </p>

          </div>

        </div>

        <div className="progress-track">

          <div
            className="progress-fill"
            style={{
              width: `${tierInfo.progress}%`,
              background: tierInfo.current.color
            }}
          />

        </div>

        <p className="next-tier">

          {

            tierInfo.next

              ?

              t("profile.spendMoreToBecome", {
                amount: (tierInfo.next.min - stats.totalSpent).toLocaleString(),
                tier: tierInfo.next.key,
              })

              :

              t("profile.highestTier")

          }

        </p>

        <NavLink to="/rewards" className="btn-solid btn-sm loyalty-redeem-btn">
          <Gift size={14} style={{ marginRight: 6, verticalAlign: "-2px" }} />
          {t("profile.redeemPoints")}
        </NavLink>

      </div>

    )}
        {/* ================= PROFILE FORM ================= */}

    <form className="profile-form-card" onSubmit={handleSubmit}>

      <h2>{t("profile.editProfile")}</h2>

      <div className="profile-form-grid">

        <div className="input-group">
          <label>{t("profile.firstName")}</label>
          <input
            type="text"
            name="firstName"
            value={form.firstName}
            onChange={handleChange}
            required
          />
        </div>

        <div className="input-group">
          <label>{t("profile.lastName")}</label>
          <input
            type="text"
            name="lastName"
            value={form.lastName}
            onChange={handleChange}
            required
          />
        </div>

        <div className="input-group">
          <label>{t("profile.email")}</label>
          <input
            type="email"
            value={form.email}
            disabled
          />
        </div>

        <div className="input-group">
          <label>{t("profile.phoneNumber")}</label>
          <input
            type="text"
            name="phone"
            value={form.phone}
            onChange={handleChange}
            required
          />
        </div>

        <div className="input-group">
          <label>{t("profile.role")}</label>
          <input
            value={form.role}
            disabled
          />
        </div>

      </div>

      <button
        className="save-profile-btn"
        disabled={saving}
      >
        {saving ? t("profile.saving") : t("profile.saveChanges")}
      </button>

    </form>

    {/* ================= TRAVEL INSIGHTS (real data, from your bookings) ================= */}

    <div className="travel-card">

      <h2>{t("profile.travelInsightsTitle")}</h2>

      {!travelInsights && (
        <p className="muted">{t("profile.noInsights")}</p>
      )}

      {travelInsights && (
        <div className="travel-grid">

          <div className="travel-box">
            <MapPin size={28} />
            <h4>{t("profile.favoriteDestination")}</h4>
            <p>
              {travelInsights.topDestination
                ? `${travelInsights.topDestination[0]} (${travelInsights.topDestination[1]} ${travelInsights.topDestination[1] > 1 ? t("profile.tripPlural") : t("profile.tripSingular")})`
                : "—"}
            </p>
          </div>

          <div className="travel-box">
            <Route size={28} />
            <h4>{t("profile.mostFlownRoute")}</h4>
            <p>{travelInsights.topRoute ? travelInsights.topRoute[0] : "—"}</p>
          </div>

          <div className="travel-box">
            <Repeat size={28} />
            <h4>{t("profile.destinationsVisited")}</h4>
            <p>{travelInsights.distinctDestinations}</p>
          </div>

          <div className="travel-box">
            <Award size={28} />
            <h4>{t("profile.averageTripSpend")}</h4>
            <p><Money amount={travelInsights.avgSpend} /></p>
          </div>

        </div>
      )}

    </div>

    {/* ================= SAVED PASSENGERS ================= */}

    <div className="travel-card">

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <div>
          <h2 style={{ marginBottom: 4 }}>{t("profile.savedPassengersTitle")}</h2>
          <p className="muted" style={{ margin: 0 }}>
            {t("profile.savedPassengersDesc")}
          </p>
        </div>
        <button className="btn-solid" onClick={openAddPassenger}>{t("profile.addPassenger")}</button>
      </div>

      {savedPassengers.length === 0 ? (
        <p className="muted" style={{ marginTop: 16 }}>{t("profile.noSavedPassengers")}</p>
      ) : (
        <div className="travel-grid" style={{ marginTop: 20 }}>
          {savedPassengers.map((p) => (
            <div className="travel-box" key={p.id} style={{ textAlign: "left", cursor: "default" }}>
              <IdCard size={26} />
              <h4>{p.firstName} {p.lastName}</h4>
              <p className="muted" style={{ margin: "4px 0" }}>
                {p.gender} · {t("profile.passportLabel")} {p.passportNumber} · {p.nationality}
              </p>
              <div className="button-row" style={{ justifyContent: "center", marginTop: 10 }}>
                <button className="btn-outline btn-sm" onClick={() => openEditPassenger(p)}>
                  <Pencil size={13} style={{ verticalAlign: "-2px", marginRight: 4 }} /> {t("profile.edit")}
                </button>
                <button className="btn-danger btn-sm" onClick={() => setDeleteTarget(p)}>
                  <Trash2 size={13} style={{ verticalAlign: "-2px", marginRight: 4 }} /> {t("profile.remove")}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>

    {passengerModal && (
      <Modal title={editingPassengerId ? t("profile.editSavedPassenger") : t("profile.addSavedPassenger")} onClose={() => setPassengerModal(false)}>
        <form onSubmit={handleSavePassenger}>
          {passengerError && <div className="alert alert-error">{passengerError}</div>}
          <div className="form-row">
            <div>
              <label>{t("flightDetails.firstName")}</label>
              <input required value={passengerForm.firstName} onChange={(e) => handlePassengerFieldChange("firstName", e.target.value)} />
            </div>
            <div>
              <label>{t("flightDetails.lastName")}</label>
              <input required value={passengerForm.lastName} onChange={(e) => handlePassengerFieldChange("lastName", e.target.value)} />
            </div>
          </div>
          <div className="form-row">
            <div>
              <label>{t("flightDetails.gender")}</label>
              <select value={passengerForm.gender} onChange={(e) => handlePassengerFieldChange("gender", e.target.value)}>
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
                value={passengerForm.dob}
                onChange={(e) => handlePassengerFieldChange("dob", e.target.value)}
              />
            </div>
          </div>
          <div className="form-row">
            <div>
              <label>{t("flightDetails.passportNumber")}</label>
              <input
                required
                placeholder={t("flightDetails.passportPlaceholder")}
                value={passengerForm.passportNumber}
                onChange={(e) => handlePassengerFieldChange("passportNumber", e.target.value.toUpperCase())}
              />
            </div>
            <div>
              <label>{t("flightDetails.nationality")}</label>
              <input required value={passengerForm.nationality} onChange={(e) => handlePassengerFieldChange("nationality", e.target.value)} />
            </div>
          </div>
          <button className="btn-solid full-width">{editingPassengerId ? t("profile.saveChanges") : t("profile.savePassenger")}</button>
        </form>
      </Modal>
    )}

    {deleteTarget && (
      <ConfirmDialog
        message={t("profile.removeConfirm", { name: `${deleteTarget.firstName} ${deleteTarget.lastName}` })}
        onConfirm={() => { removeSavedPassenger(deleteTarget.id); setDeleteTarget(null); showToast(t("profile.passengerRemoved")); }}
        onCancel={() => setDeleteTarget(null)}
      />
    )}

    {/* ================= EMAIL NOTIFICATIONS ================= */}

    <EmailNotifications userId={user.userId} userEmail={user.email} />

    {/* ================= FREQUENT FLYER ================= */}

    <div className="frequent-card">

      <div>

        <h2>{t("profile.frequentFlyerNumber")}</h2>

        <h1>
          FF-
          {String(user.userId).padStart(6, "0")}
        </h1>

        <p>
          {t("profile.ffDesc")}
        </p>

      </div>

      <div className="qr-placeholder">

        <img
          src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=FrequentFlyer"
          alt="QR Code"
        />

      </div>

    </div>

  </div>

</div>
);
}