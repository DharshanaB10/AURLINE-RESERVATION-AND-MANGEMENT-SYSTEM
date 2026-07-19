import { useEffect, useMemo, useState } from "react";
import {
  Download, Search, Wallet, CheckCircle2, Clock, XCircle, RotateCcw,
} from "lucide-react";
import { bookingsApi, paymentsApi } from "../../api/services";
import Loader from "../../components/Loader";
import EmptyState from "../../components/EmptyState";
import { useToast } from "../../context/ToastContext";

const STATUS_ICON = {
  Completed: CheckCircle2,
  Pending: Clock,
  Failed: XCircle,
  Refunded: RotateCcw,
};

function toCsvValue(value) {
  const str = String(value ?? "");
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function downloadCsv(rows, filename) {
  const header = [
    "Payment ID", "Booking ID", "Passenger", "Flight", "Travel Date",
    "Amount (₹)", "Payment Method", "Transaction ID", "Status", "Payment Date",
  ];

  const lines = [header.map(toCsvValue).join(",")];

  rows.forEach((r) => {
    lines.push(
      [
        r.paymentId,
        r.bookingId,
        r.userName,
        r.flightNumber,
        r.travelDate ? new Date(r.travelDate).toLocaleDateString() : "",
        Number(r.amount).toFixed(2),
        r.paymentMethod,
        r.transactionId,
        r.paymentStatus,
        r.paymentDate ? new Date(r.paymentDate).toLocaleString() : "",
      ]
        .map(toCsvValue)
        .join(",")
    );
  });

  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export default function PaymentReport() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState([]);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  useEffect(() => {
    let cancelled = false;

    Promise.all([bookingsApi.getAll(), paymentsApi.getAll()])
      .then(([bookingsRes, paymentsRes]) => {
        if (cancelled) return;

        const bookings = bookingsRes.data || [];
        const bookingsById = new Map(bookings.map((b) => [b.bookingId, b]));

        const merged = (paymentsRes.data || []).map((p) => {
          const booking = bookingsById.get(p.bookingId) || {};
          return {
            ...p,
            userName: booking.userName || "Unknown Passenger",
            flightNumber: booking.flightNumber || "—",
            travelDate: booking.travelDate || null,
          };
        });

        merged.sort((a, b) => new Date(b.paymentDate) - new Date(a.paymentDate));
        setRows(merged);
      })
      .catch(() => {
        if (!cancelled) showToast("Failed to load payment report.", "error");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      const matchesStatus = statusFilter === "All" || r.paymentStatus === statusFilter;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        r.userName?.toLowerCase().includes(q) ||
        r.flightNumber?.toLowerCase().includes(q) ||
        r.transactionId?.toLowerCase().includes(q) ||
        String(r.bookingId).includes(q) ||
        String(r.paymentId).includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [rows, query, statusFilter]);

  const summary = useMemo(() => {
    const totalRevenue = filtered
      .filter((r) => r.paymentStatus === "Completed")
      .reduce((sum, r) => sum + Number(r.amount || 0), 0);
    const byStatus = { Completed: 0, Pending: 0, Failed: 0, Refunded: 0 };
    filtered.forEach((r) => {
      if (byStatus[r.paymentStatus] !== undefined) byStatus[r.paymentStatus] += 1;
    });
    return { totalRevenue, byStatus, count: filtered.length };
  }, [filtered]);

  const handleDownload = () => {
    if (filtered.length === 0) {
      showToast("Nothing to export for the current filters.", "error");
      return;
    }
    const stamp = new Date().toISOString().slice(0, 10);
    downloadCsv(filtered, `passenger-payment-report-${stamp}.csv`);
    showToast("Report downloaded successfully.");
  };

  if (loading) return <Loader label="Building payment report..." />;

  return (
    <div>
      <div className="admin-page-header">
        <h2>Passenger Payment Report</h2>
        <button className="btn-solid report-download-btn" onClick={handleDownload}>
          <Download size={16} />
          {" "}Download Report (CSV)
        </button>
      </div>

      <div className="stat-grid report-stat-grid">
        <div className="stat-card stat-card-c1">
          <span className="stat-card-icon"><Wallet size={18} /></span>
          <span className="stat-value">₹{summary.totalRevenue.toLocaleString()}</span>
          <span className="stat-label">Total Collected</span>
        </div>
        <div className="stat-card stat-card-c4">
          <span className="stat-card-icon"><CheckCircle2 size={18} /></span>
          <span className="stat-value">{summary.byStatus.Completed}</span>
          <span className="stat-label">Completed</span>
        </div>
        <div className="stat-card stat-card-c3">
          <span className="stat-card-icon"><Clock size={18} /></span>
          <span className="stat-value">{summary.byStatus.Pending}</span>
          <span className="stat-label">Pending</span>
        </div>
        <div className="stat-card stat-card-c2">
          <span className="stat-card-icon"><XCircle size={18} /></span>
          <span className="stat-value">{summary.byStatus.Failed + summary.byStatus.Refunded}</span>
          <span className="stat-label">Failed / Refunded</span>
        </div>
      </div>

      <div className="report-toolbar">
        <div className="report-search">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search passenger, flight, transaction ID..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="All">All Statuses</option>
          <option value="Completed">Completed</option>
          <option value="Pending">Pending</option>
          <option value="Failed">Failed</option>
          <option value="Refunded">Refunded</option>
        </select>
      </div>

      {filtered.length === 0 && <EmptyState message="No payments match your filters." />}

      {filtered.length > 0 && (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Payment ID</th>
                <th>Passenger</th>
                <th>Flight</th>
                <th>Travel Date</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Transaction ID</th>
                <th>Status</th>
                <th>Payment Date</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => {
                const StatusIcon = STATUS_ICON[r.paymentStatus] || Clock;
                return (
                  <tr key={r.paymentId}>
                    <td>{r.paymentId}</td>
                    <td>{r.userName}</td>
                    <td>{r.flightNumber}</td>
                    <td>{r.travelDate ? new Date(r.travelDate).toLocaleDateString() : "—"}</td>
                    <td>₹{Number(r.amount).toLocaleString()}</td>
                    <td>{r.paymentMethod}</td>
                    <td>{r.transactionId}</td>
                    <td>
                      <span
                        className={`badge badge-${
                          r.paymentStatus === "Completed"
                            ? "success"
                            : r.paymentStatus === "Failed"
                            ? "danger"
                            : "neutral"
                        }`}
                      >
                        <StatusIcon size={12} style={{ marginRight: 4, verticalAlign: "-2px" }} />
                        {r.paymentStatus}
                      </span>
                    </td>
                    <td>{r.paymentDate ? new Date(r.paymentDate).toLocaleString() : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
