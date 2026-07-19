
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useLanguage } from "../context/LanguageContext";
import LanguageSelector from "../components/LanguageSelector";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [pendingRedirect, setPendingRedirect] = useState(null);
  const { login } = useAuth();
  const { showToast } = useToast();
  const { t, hasChosenLanguage } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const user = await login(form.email, form.password);
      showToast(t("login.welcomeToast", { name: user.name }));
      const redirectTo =
        location.state?.from?.pathname || (user.role === "Admin" ? "/admin" : "/");

      // First-time visitors are asked to pick a display language right
      // after signing in, before landing on the rest of the site.
      if (!hasChosenLanguage) {
        setPendingRedirect(redirectTo);
      } else {
        navigate(redirectTo, { replace: true });
      }
    } catch (err) {
      setError(err?.response?.data?.message || t("login.invalidCredentials"));
    } finally {
      setBusy(false);
    }
  };

  if (pendingRedirect) {
    return (
      <LanguageSelector
        onDone={() => navigate(pendingRedirect, { replace: true })}
      />
    );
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
          "url('https://images.rawpixel.com/image_social_landscape/cHJpdmF0ZS9sci9pbWFnZXMvd2Vic2l0ZS8yMDI0LTA0L2FuZ3VzdGVvd19iZWF1dGlmdWxfc3Vuc2V0X3NreV9hYm92ZV9jbG91ZHNfd2l0aF9kcmFtYXRpY19saWdodF84Nzg3YjgwYS02YTQ0LTQ0ZTUtYWFhMy1hNWJjMmE3YTcxMDJfMS5qcGc.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <form
        className="auth-card"
        onSubmit={handleSubmit}
        style={{
          background: "rgba(255,255,255,0.9)",
          padding: "2rem",
          borderRadius: "12px",
          boxShadow: "0 8px 20px rgba(0,0,0,0.2)",
          width: "100%",
          maxWidth: "400px",
          textAlign: "center",
        }}
      >
        <img
          src="https://cdn-icons-png.flaticon.com/512/747/747376.png"
          alt="Login Icon"
          style={{ width: "80px", marginBottom: "1rem" }}
        />

        <h2 style={{ marginBottom: "0.5rem", color: "#333" }}>{t("login.welcomeBack")}</h2>
        <p className="auth-sub" style={{ marginBottom: "1.5rem", color: "#666" }}>
          {t("login.subtitle")}
        </p>

        {error && (
          <div
            className="alert alert-error"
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

        <label style={{ display: "block", textAlign: "left", marginBottom: "0.3rem" }}>
          {t("login.email")}
        </label>
        <input
          type="email"
          name="email"
          required
          value={form.email}
          onChange={handleChange}
          placeholder="you@example.com"
          style={{
            width: "100%",
            padding: "0.8rem",
            borderRadius: "8px",
            border: "1px solid #ccc",
            marginBottom: "1rem",
          }}
        />

        <label style={{ display: "block", textAlign: "left", marginBottom: "0.3rem" }}>
          {t("login.password")}
        </label>
        <input
          type="password"
          name="password"
          required
          value={form.password}
          onChange={handleChange}
          placeholder="••••••••"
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
          {busy ? t("login.signingIn") : t("login.submit")}
        </button>

        <p className="auth-footer" style={{ marginTop: "1rem", color: "#555" }}>
          {t("login.noAccount")}{" "}
          <Link to="/register" style={{ color: "#0077ff", fontWeight: "bold" }}>
            {t("login.registerHere")}
          </Link>
        </p>

       
      </form>
    </div>
  );
}
