import { useNavigate } from "react-router-dom";
import { Heart } from "lucide-react";
import { usePreferences } from "../context/PreferencesContext";
import AirlineLogo from "../components/AirlineLogo";
import Money from "../components/Money";
import EmptyState from "../components/EmptyState";

export default function SavedFlights() {
  const { savedFlights, removeSaved } = usePreferences();
  const navigate = useNavigate();

  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100vw",
        backgroundImage:
          "linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url('https://images.rawpixel.com/image_social_landscape/cHJpdmF0ZS9sci9pbWFnZXMvd2Vic2l0ZS8yMDI0LTA0L2FuZ3VzdGVvd19iZWF1dGlmdWxfc3Vuc2V0X3NreV9hYm92ZV9jbG91ZHNfd2l0aF9kcmFtYXRpY19saWdodF84Nzg3YjgwYS02YTQ0LTQ0ZTUtYWFhMy1hNWJjMmE3YTcxMDJfMS5qcGc.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "2rem",
      }}
    >
      <h1
        style={{
          textAlign: "center",
          color: "#fff",
          marginBottom: "2rem",
          fontSize: "2.5rem",
          fontWeight: "bold",
          textShadow: "0 2px 6px rgba(0,0,0,0.5)",
        }}
      >
        ✈️ Saved Flights
      </h1>

      {savedFlights.length === 0 && (
        <EmptyState
          message="You haven't saved any flights yet. Tap the heart icon on a flight to save it here."
          image="https://cdn-icons-png.flaticon.com/512/190/190601.png"
        />
      )}

      <div style={{ width: "100%", maxWidth: "900px" }}>
        {savedFlights.map((f) => (
          <div
            key={f.flightId}
            style={{
              background: "rgba(255,255,255,0.9)",
              backdropFilter: "blur(10px)",
              borderRadius: "16px",
              boxShadow: "0 8px 20px rgba(0,0,0,0.25)",
              marginBottom: "1.5rem",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "1.5rem",
              transition: "transform 0.2s ease, box-shadow 0.2s ease",
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = "scale(1.02)";
              e.currentTarget.style.boxShadow = "0 12px 25px rgba(0,0,0,0.35)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = "scale(1)";
              e.currentTarget.style.boxShadow = "0 8px 20px rgba(0,0,0,0.25)";
            }}
          >
            {/* Airline + Route */}
            <div>
              <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
                <AirlineLogo name={f.airlineName} size={40} />
                <div>
                  <strong style={{ fontSize: "1.2rem" }}>
                    {f.airlineName || "Airline"}
                  </strong>
                  <span style={{ color: "#666" }}> · {f.flightNumber}</span>
                </div>
              </div>

              <div
                style={{
                  marginTop: "1rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "1rem",
                  fontSize: "1rem",
                  color: "#333",
                }}
              >
                <div>
                  <span style={{ fontWeight: "bold" }}>{f.source}</span>
                  <img
                    src="https://cdn-icons-png.flaticon.com/512/69/69906.png"
                    alt="Departure"
                    style={{ width: "20px", marginLeft: "6px" }}
                  />
                </div>
                <div style={{ color: "#0077ff", fontWeight: "bold" }}>
                  ✈️ {f.duration || ""}
                </div>
                <div>
                  <span style={{ fontWeight: "bold" }}>{f.destination}</span>
                  <img
                    src="https://cdn-icons-png.flaticon.com/512/69/69907.png"
                    alt="Arrival"
                    style={{ width: "20px", marginLeft: "6px" }}
                  />
                </div>
              </div>
            </div>

            {/* Price + Actions */}
            <div style={{ textAlign: "right" }}>
              <button
                onClick={() => removeSaved(f.flightId)}
                title="Remove from saved"
                style={{
                  marginBottom: "0.5rem",
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  color: "#d8000c",
                }}
              >
                <Heart size={20} fill="currentColor" />
              </button>
              <span
                style={{
                  display: "block",
                  marginBottom: "0.5rem",
                  fontWeight: "bold",
                  color: "#004aad",
                  fontSize: "1.2rem",
                }}
              >
                <Money amount={f.price} />
              </span>
              <button
                onClick={() => navigate(`/flights/${f.flightId}`)}
                style={{
                  background: "linear-gradient(90deg, #0077ff, #00c6ff)",
                  color: "#fff",
                  border: "none",
                  padding: "0.7rem 1.2rem",
                  borderRadius: "10px",
                  cursor: "pointer",
                  fontWeight: "bold",
                  transition: "background 0.3s ease",
                }}
              >
                View & Book
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
