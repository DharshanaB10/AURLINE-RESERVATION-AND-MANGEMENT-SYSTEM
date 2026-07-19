import { useEffect, useState } from "react";
import {
  Plane,
  Search,
  Clock,
  MapPin,
  Calendar,
  RefreshCw,
} from "lucide-react";

import { flightsApi } from "../../api/services";
import "./FlightStatus.css";

export default function FlightStatus() {
  const [flights, setFlights] = useState([]);
  const [filteredFlights, setFilteredFlights] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const loadFlights = async () => {
    try {
      setLoading(true);

      const res = await flightsApi.getAll();

      setFlights(res.data);
      setFilteredFlights(res.data);
    } catch (err) {
      console.error("Failed to load flights:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFlights();

    const interval = setInterval(loadFlights, 10000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    let data = [...flights];

    if (search.trim()) {
      const value = search.toLowerCase();

      data = data.filter(
        (flight) =>
          flight.flightNumber?.toLowerCase().includes(value) ||
          flight.airlineName?.toLowerCase().includes(value) ||
          flight.source?.toLowerCase().includes(value) ||
          flight.destination?.toLowerCase().includes(value)
      );
    }

    if (statusFilter !== "All") {
      data = data.filter(
        (flight) =>
          flight.status?.toLowerCase() ===
          statusFilter.toLowerCase()
      );
    }

    setFilteredFlights(data);
  }, [search, statusFilter, flights]);

  const getStatusClass = (status = "") => {
    switch (status.toLowerCase()) {
      case "boarding":
        return "boarding";

      case "scheduled":
        return "scheduled";

      case "departed":
        return "departed";

      case "arrived":
        return "arrived";

      case "delayed":
        return "delayed";

      case "cancelled":
        return "cancelled";

      default:
        return "scheduled";
    }
  };

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleString([], {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  if (loading) {
    return (
      <div className="flight-status-loading">
        <h2>Loading Live Flight Status...</h2>
      </div>
    );
  }

  return (
    <div className="flight-status-page">

      <div className="status-header">

        <h1>
          <Plane size={32} />
          Live Flight Status
        </h1>

        <button
          className="refresh-btn"
          onClick={loadFlights}
        >
          <RefreshCw size={18} />
          Refresh
        </button>

      </div>

      <div className="status-toolbar">

        <div className="search-box">

          <Search size={18} />

          <input
            type="text"
            placeholder="Search by Flight Number, Airline, Source or Destination..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Status</option>
          <option value="Scheduled">Scheduled</option>
          <option value="Boarding">Boarding</option>
          <option value="Delayed">Delayed</option>
          <option value="Departed">Departed</option>
          <option value="Arrived">Arrived</option>
          <option value="Cancelled">Cancelled</option>
        </select>

      </div>

      <div className="flight-grid">

        {filteredFlights.map((flight) => (

          <div
            key={flight.flightId}
            className="flight-card"
          >
                        <div className="flight-card-header">

              <div>
                <h2>{flight.flightNumber}</h2>
                <p className="airline-name">
                  {flight.airlineName}
                </p>
              </div>

              <span
                className={`status-badge ${getStatusClass(
                  flight.status
                )}`}
              >
                {flight.status}
              </span>

            </div>

            <div className="route">

              <div className="city">

                <MapPin size={18} />

                <div>
                  <small>From</small>
                  <h3>{flight.source}</h3>
                </div>

              </div>

              <Plane className="route-plane" size={20} />

              <div className="city">

                <MapPin size={18} />

                <div>
                  <small>To</small>
                  <h3>{flight.destination}</h3>
                </div>

              </div>

            </div>

            <div className="flight-info">

              <div className="info-box">

                <Clock size={18} />

                <div>
                  <small>Departure</small>
                  <p>{formatDate(flight.departureTime)}</p>
                </div>

              </div>

              <div className="info-box">

                <Clock size={18} />

                <div>
                  <small>Arrival</small>
                  <p>{formatDate(flight.arrivalTime)}</p>
                </div>

              </div>

            </div>

            <div className="flight-info">

              <div className="info-box">

                <Calendar size={18} />

                <div>
                  <small>Duration</small>
                  <p>{flight.duration}</p>
                </div>

              </div>

              <div className="info-box">

                <Plane size={18} />

                <div>
                  <small>Aircraft</small>
                  <p>{flight.aircraftName}</p>
                </div>

              </div>

            </div>

            <div className="flight-footer">

              <div>
                <span className="footer-label">
                  Available Seats
                </span>
                <h3>{flight.availableSeats}</h3>
              </div>

              <div>
                <span className="footer-label">
                  Ticket Price
                </span>
                <h3>₹ {flight.price}</h3>
              </div>

            </div>

          </div>

        ))}
        
                {filteredFlights.length === 0 && (
          <div className="no-flights">

            <Plane size={60} />

            <h2>No Flights Found</h2>

            <p>
              No flights match your search or selected status.
            </p>

          </div>
        )}

      </div>

    </div>
  );
}

       
          
          