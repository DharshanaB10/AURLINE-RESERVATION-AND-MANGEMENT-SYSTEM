import { createContext, useContext, useEffect, useState } from "react";

const SAVED_KEY = "skybook_saved_flights";
const RECENT_KEY = "skybook_recent_flights";
const PASSENGERS_KEY = "skybook_saved_passengers";
const MAX_RECENT = 6;

const PreferencesContext = createContext(null);

function readList(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function PreferencesProvider({ children }) {
  const [savedFlights, setSavedFlights] = useState(() => readList(SAVED_KEY));
  const [recentFlights, setRecentFlights] = useState(() => readList(RECENT_KEY));
  const [savedPassengers, setSavedPassengers] = useState(() => readList(PASSENGERS_KEY));

  useEffect(() => {
    localStorage.setItem(SAVED_KEY, JSON.stringify(savedFlights));
  }, [savedFlights]);

  useEffect(() => {
    localStorage.setItem(RECENT_KEY, JSON.stringify(recentFlights));
  }, [recentFlights]);

  useEffect(() => {
    localStorage.setItem(PASSENGERS_KEY, JSON.stringify(savedPassengers));
  }, [savedPassengers]);

  // ---- Saved passenger profiles (for one-tap autofill during booking) ----
  // Stored locally per-browser. See BACKEND_CHANGES_NEEDED.md if you'd like
  // these synced server-side to a user's account instead.
  const addSavedPassenger = (passenger) => {
    const withId = { ...passenger, id: passenger.id || `p_${Date.now()}_${Math.random().toString(36).slice(2, 7)}` };
    setSavedPassengers((prev) => [...prev.filter((p) => p.id !== withId.id), withId]);
    return withId;
  };

  const updateSavedPassenger = (id, patch) => {
    setSavedPassengers((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const removeSavedPassenger = (id) => {
    setSavedPassengers((prev) => prev.filter((p) => p.id !== id));
  };

  const isSaved = (flightId) => savedFlights.some((f) => f.flightId === flightId);

  const toggleSaved = (flight) => {
    setSavedFlights((prev) =>
      prev.some((f) => f.flightId === flight.flightId)
        ? prev.filter((f) => f.flightId !== flight.flightId)
        : [...prev, flight]
    );
  };

  const removeSaved = (flightId) => {
    setSavedFlights((prev) => prev.filter((f) => f.flightId !== flightId));
  };

  const recordView = (flight) => {
    setRecentFlights((prev) => {
      const withoutDup = prev.filter((f) => f.flightId !== flight.flightId);
      return [flight, ...withoutDup].slice(0, MAX_RECENT);
    });
  };

  return (
    <PreferencesContext.Provider
      value={{
        savedFlights, recentFlights, isSaved, toggleSaved, removeSaved, recordView,
        savedPassengers, addSavedPassenger, updateSavedPassenger, removeSavedPassenger,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  return useContext(PreferencesContext);
}
