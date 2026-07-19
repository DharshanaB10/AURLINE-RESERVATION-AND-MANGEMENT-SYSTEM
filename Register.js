import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useLanguage } from "../context/LanguageContext";
import LanguageSelector from "../components/LanguageSelector";

const initialForm = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  password: "",
};

export default function Register() {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showLanguageStep, setShowLanguageStep] = useState(false);
  const { register } = useAuth();
  const { showToast } = useToast();
  const { t, hasChosenLanguage } = useLanguage();
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await register({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phone: form.phone,
        password: form.password,
        roleId: 2,
      });
      showToast(t("register.successToast"));

      // Ask brand-new users to pick a display language right after they
      // register, before sending them on to log in.
      if (!hasChosenLanguage) {
        setShowLanguageStep(true);
      } else {
        navigate("/login");
      }
    } catch (err) {
      setError(err?.response?.data?.message || t("register.failed"));
    } finally {
      setBusy(false);
    }
  };

  if (showLanguageStep) {
    return <LanguageSelector onDone={() => navigate("/login")} />;
  }

  return (
    <div
      className="auth-page"
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundImage:
          "url('https://images.rawpixel.com/image_social_landscape/cHJpdmF0ZS9sci9pbWFnZXMvd2Vic2l0ZS8yMDI0LTA0L2FuZ3VzdGVvd19iZWF1dGlmdWxfc3Vuc2V0X3NreV9hYm92ZV9jbG91ZHNfd2l0aF9kcmFtYXRpY19saWdodF84Nzg3YjgwYS02YTQ0LTQ0ZTUtYWFhMy1hNWJjMmE3YTcxMDJfMS5qcGc.jpg')", // airplane wing view
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <form
        className="auth-card"
        onSubmit={handleSubmit}
        style={{
          background: "rgba(255,255,255,0.95)",
          padding: "2rem",
          borderRadius: "12px",
          boxShadow: "0 8px 20px rgba(0,0,0,0.2)",
          width: "100%",
          maxWidth: "450px",
          textAlign: "center",
        }}
      >
        <img
          src="https://cdn-icons-png.flaticon.com/512/747/747376.png" // airplane icon
          alt="Airline Register"
          style={{ width: "80px", marginBottom: "1rem" }}
        />

        <h2 style={{ marginBottom: "0.5rem", color: "#333" }}>{t("register.createAccount")}</h2>
        <p style={{ marginBottom: "1.5rem", color: "#666" }}>
          {t("register.subtitle")}
        </p>

        {error && (
          <div
            style={{
              background: "#ffdddd",
              color: "#d8000c",
              padding: "0.5rem",
              borderRadius: "6px",
              marginBottom: "1rem",
            }}
          >
            {error}
          </div>
        )}

        <div
          className="form-row"
          style={{
            display: "flex",
            gap: "1rem",
            marginBottom: "1rem",
          }}
        >
          <div style={{ flex: 1 }}>
            <label>{t("register.firstName")}</label>
            <input
              name="firstName"
              required
              value={form.firstName}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: "0.8rem",
                borderRadius: "8px",
                border: "1px solid #ccc",
              }}
            />
          </div>
          <div style={{ flex: 1 }}>
            <label>{t("register.lastName")}</label>
            <input
              name="lastName"
              required
              value={form.lastName}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: "0.8rem",
                borderRadius: "8px",
                border: "1px solid #ccc",
              }}
            />
          </div>
        </div>

        <label>{t("register.email")}</label>
        <input
          type="email"
          name="email"
          required
          value={form.email}
          onChange={handleChange}
          style={{
            width: "100%",
            padding: "0.8rem",
            borderRadius: "8px",
            border: "1px solid #ccc",
            marginBottom: "1rem",
          }}
        />

        <label>{t("register.phone")}</label>
        <input
          name="phone"
          required
          value={form.phone}
          onChange={handleChange}
          style={{
            width: "100%",
            padding: "0.8rem",
            borderRadius: "8px",
            border: "1px solid #ccc",
            marginBottom: "1rem",
          }}
        />

        <label>{t("register.password")}</label>
        <input
          type="password"
          name="password"
          required
          minLength={6}
          value={form.password}
          onChange={handleChange}
          style={{
            width: "100%",
            padding: "0.8rem",
            borderRadius: "8px",
            border: "1px solid #ccc",
            marginBottom: "1.5rem",
          }}
        />

        <button
          className="btn-solid full-width"
          disabled={busy}
          style={{
            width: "100%",
            padding: "0.9rem",
            borderRadius: "8px",
            border: "none",
            background: busy ? "#999" : "#0077ff",
            color: "#fff",
            fontWeight: "bold",
            cursor: busy ? "not-allowed" : "pointer",
            transition: "background 0.3s ease",
          }}
        >
          {busy ? t("register.creatingAccount") : t("register.submit")}
        </button>

        <p style={{ marginTop: "1rem", color: "#555" }}>
          {t("register.haveAccount")}{" "}
          <Link to="/login" style={{ color: "#0077ff", fontWeight: "bold" }}>
            {t("register.loginHere")}
          </Link>
        </p>

        
      </form>
    </div>
  );
}
