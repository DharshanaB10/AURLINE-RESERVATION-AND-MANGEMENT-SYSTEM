import { useEffect, useState } from "react";
import { flightsApi, airlinesApi, aircraftsApi, airportsApi } from "../../api/services";
import { useToast } from "../../context/ToastContext";
import Loader from "../../components/Loader";
import EmptyState from "../../components/EmptyState";
import Modal from "../../components/Modal";
import ConfirmDialog from "../../components/ConfirmDialog";
import AirlineLogo from "../../components/AirlineLogo";

const emptyForm = {
  flightNumber: "",
  airlineId: "",
  aircraftId: "",
  sourceAirportId: "",
  destinationAirportId: "",
  departureTime: "",
  arrivalTime: "",
  duration: "",
  price: "",
  availableSeats: "",
  status: "Scheduled",
};

export default function ManageFlights() {
  const { showToast } = useToast();
  const [flights, setFlights] = useState([]);
  const [airlines, setAirlines] = useState([]);
  const [aircrafts, setAircrafts] = useState([]);
  const [airports, setAirports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [f, al, ac, ap] = await Promise.all([
        flightsApi.getAll(),
        airlinesApi.getAll(),
        aircraftsApi.getAll(),
        airportsApi.getAll(),
      ]);
      setFlights(f.data || []);
      setAirlines(al.data || []);
      setAircrafts(ac.data || []);
      setAirports(ap.data || []);
    } catch {
      showToast("Failed to load flight data.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  // The Flights list API returns names only (no FK ids), so we best-effort
  // resolve ids by matching names against the reference lists when editing.
  const openEdit = (flight) => {
    const airline = airlines.find((a) => a.airlineName === flight.airlineName);
    const aircraft = aircrafts.find((a) => a.aircraftName === flight.aircraftName);
    const source = airports.find((a) => a.airportName === flight.source);
    const destination = airports.find((a) => a.airportName === flight.destination);

    setEditing(flight);
    setForm({
      flightNumber: flight.flightNumber || "",
      airlineId: airline?.airlineId || "",
      aircraftId: aircraft?.aircraftId || "",
      sourceAirportId: source?.airportId || "",
      destinationAirportId: destination?.airportId || "",
      departureTime: flight.departureTime ? flight.departureTime.slice(0, 16) : "",
      arrivalTime: flight.arrivalTime ? flight.arrivalTime.slice(0, 16) : "",
      duration: flight.duration || "",
      price: flight.price || "",
      availableSeats: flight.availableSeats ?? "",
      status: flight.status || "Scheduled",
    });
    setShowModal(true);
  };

  const handleChange = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      flightNumber: form.flightNumber,
      airlineId: Number(form.airlineId),
      aircraftId: Number(form.aircraftId),
      sourceAirportId: Number(form.sourceAirportId),
      destinationAirportId: Number(form.destinationAirportId),
      departureTime: form.departureTime,
      arrivalTime: form.arrivalTime,
      duration: form.duration,
      price: Number(form.price),
      availableSeats: Number(form.availableSeats),
      status: form.status,
    };
    try {
      if (editing) {
        await flightsApi.update(editing.flightId, payload);
        showToast("Flight updated successfully.");
      } else {
        await flightsApi.create(payload);
        showToast("Flight created successfully.");
      }
      setShowModal(false);
      loadAll();
    } catch (err) {
      showToast(err?.response?.data?.message || "Operation failed.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await flightsApi.delete(deleteTarget.flightId);
      showToast("Flight deleted successfully.");
      setDeleteTarget(null);
      loadAll();
    } catch (err) {
      showToast(err?.response?.data?.message || "Delete failed.", "error");
      setDeleteTarget(null);
    }
  };

  if (loading) return <Loader label="Loading flights..." />;

  return (
    <div>
      <div className="admin-page-header">
        <h2>Flights</h2>
        <button className="btn-solid" onClick={openCreate}>+ Add Flight</button>
      </div>

      {flights.length === 0 && <EmptyState message="No flights found." />}

      {flights.length > 0 && (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th><th>Flight No.</th><th>Airline</th><th>Route</th>
                <th>Departure</th><th>Price</th><th>Seats</th><th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {flights.map((f) => (
                <tr key={f.flightId}>
                  <td>{f.flightId}</td>
                  <td>{f.flightNumber}</td>
                  <td>
                    <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <AirlineLogo name={f.airlineName} size={24} /> {f.airlineName}
                    </span>
                  </td>
                  <td>{f.source} → {f.destination}</td>
                  <td>{f.departureTime ? new Date(f.departureTime).toLocaleString() : "-"}</td>
                  <td>₹{Number(f.price).toLocaleString()}</td>
                  <td>{f.availableSeats}</td>
                  <td><span className="badge badge-neutral">{f.status}</span></td>
                  <td className="table-actions">
                    <button className="btn-outline btn-sm" onClick={() => openEdit(f)}>Edit</button>
                    <button className="btn-danger btn-sm" onClick={() => setDeleteTarget(f)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <Modal title={editing ? "Edit Flight" : "Add Flight"} onClose={() => setShowModal(false)} wide>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div>
                <label>Flight Number</label>
                <input required value={form.flightNumber} onChange={(e) => handleChange("flightNumber", e.target.value)} />
              </div>
              <div>
                <label>Status</label>
                <select value={form.status} onChange={(e) => handleChange("status", e.target.value)}>
                  <option>Scheduled</option>
                  <option>Delayed</option>
                  <option>Cancelled</option>
                  <option>Completed</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div>
                <label>Airline</label>
                <select required value={form.airlineId} onChange={(e) => handleChange("airlineId", e.target.value)}>
                  <option value="">Select Airline</option>
                  {airlines.map((a) => <option key={a.airlineId} value={a.airlineId}>{a.airlineName}</option>)}
                </select>
              </div>
              <div>
                <label>Aircraft</label>
                <select required value={form.aircraftId} onChange={(e) => handleChange("aircraftId", e.target.value)}>
                  <option value="">Select Aircraft</option>
                  {aircrafts.map((a) => <option key={a.aircraftId} value={a.aircraftId}>{a.aircraftName}</option>)}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div>
                <label>Source Airport</label>
                <select required value={form.sourceAirportId} onChange={(e) => handleChange("sourceAirportId", e.target.value)}>
                  <option value="">Select Airport</option>
                  {airports.map((a) => <option key={a.airportId} value={a.airportId}>{a.airportName} ({a.city})</option>)}
                </select>
              </div>
              <div>
                <label>Destination Airport</label>
                <select required value={form.destinationAirportId} onChange={(e) => handleChange("destinationAirportId", e.target.value)}>
                  <option value="">Select Airport</option>
                  {airports.map((a) => <option key={a.airportId} value={a.airportId}>{a.airportName} ({a.city})</option>)}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div>
                <label>Departure Time</label>
                <input type="datetime-local" required value={form.departureTime} onChange={(e) => handleChange("departureTime", e.target.value)} />
              </div>
              <div>
                <label>Arrival Time</label>
                <input type="datetime-local" required value={form.arrivalTime} onChange={(e) => handleChange("arrivalTime", e.target.value)} />
              </div>
            </div>

            <div className="form-row">
              <div>
                <label>Duration (e.g. 2h 30m)</label>
                <input required value={form.duration} onChange={(e) => handleChange("duration", e.target.value)} />
              </div>
              <div>
                <label>Price</label>
                <input type="number" required min="0" value={form.price} onChange={(e) => handleChange("price", e.target.value)} />
              </div>
            </div>

            <label>Available Seats</label>
            <input type="number" required min="0" value={form.availableSeats} onChange={(e) => handleChange("availableSeats", e.target.value)} />

            <button className="btn-solid full-width" disabled={saving}>
              {saving ? "Saving..." : editing ? "Save Changes" : "Create Flight"}
            </button>
          </form>
        </Modal>
      )}

      {deleteTarget && (
        <ConfirmDialog
          message={`Delete flight ${deleteTarget.flightNumber}? This cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
