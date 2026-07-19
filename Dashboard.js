import { useEffect, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import {
  Users, PlaneTakeoff, Building2, ClipboardList,
  UsersRound, Wallet, CheckCircle2, XCircle,
} from "lucide-react";
import { dashboardApi } from "../../api/services";
import Loader from "../../components/Loader";

const COLORS = ["#1c6dd0", "#f2a900", "#2ea043", "#d9455f", "#7c5cff"];

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [recent, setRecent] = useState([]);
  const [revenue, setRevenue] = useState([]);
  const [flightStats, setFlightStats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      dashboardApi.getSummary(),
      dashboardApi.getRecentBookings(),
      dashboardApi.getRevenue(),
      dashboardApi.getFlightStatistics(),
    ])
      .then(([s, r, rev, fs]) => {
        setSummary(s.data);
        setRecent(r.data || []);
        setRevenue(
          (rev.data || []).map((x) => ({
            name: `${x.month}/${x.year}`,
            total: x.total,
          }))
        );
        setFlightStats(fs.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader label="Loading dashboard..." />;
  if (!summary) return null;

  const cards = [
    { label: "Total Users", value: summary.totalUsers, icon: Users },
    { label: "Total Flights", value: summary.totalFlights, icon: PlaneTakeoff },
    { label: "Total Airlines", value: summary.totalAirlines, icon: Building2 },
    { label: "Total Bookings", value: summary.totalBookings, icon: ClipboardList },
    { label: "Total Passengers", value: summary.totalPassengers, icon: UsersRound },
    { label: "Total Revenue", value: `₹${Number(summary.totalRevenue).toLocaleString()}`, icon: Wallet },
    { label: "Confirmed Bookings", value: summary.confirmedBookings, icon: CheckCircle2 },
    { label: "Cancelled Bookings", value: summary.cancelledBookings, icon: XCircle },
  ];

  return (
    <div>
      <h2>Dashboard</h2>

      <div className="stat-grid">
        {cards.map((c, i) => {
          const Icon = c.icon;
          return (
            <div className={`stat-card stat-card-c${(i % 4) + 1}`} key={c.label}>
              <span className="stat-card-icon"><Icon size={18} /></span>
              <span className="stat-value">{c.value}</span>
              <span className="stat-label">{c.label}</span>
            </div>
          );
        })}
      </div>

      <div className="chart-grid">
        <div className="chart-panel">
          <h4>Monthly Revenue</h4>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={revenue}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="total" fill="#1c6dd0" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-panel">
          <h4>Flights by Status</h4>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={flightStats}
                dataKey="count"
                nameKey="status"
                cx="50%"
                cy="50%"
                outerRadius={90}
                label
              >
                {flightStats.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Legend />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card-panel">
        <h4>Recent Bookings</h4>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>User</th>
                <th>Flight</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((b) => (
                <tr key={b.bookingId}>
                  <td>{b.bookingId}</td>
                  <td>{b.userName}</td>
                  <td>{b.flightNumber}</td>
                  <td>₹{Number(b.amount).toLocaleString()}</td>
                  <td>
                    <span className={`badge badge-${b.status === "Confirmed" ? "success" : b.status === "Cancelled" ? "danger" : "neutral"}`}>
                      {b.status}
                    </span>
                  </td>
                  <td>{new Date(b.date).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
