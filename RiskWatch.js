import { useEffect, useState } from "react";
import { ShieldAlert, AlertTriangle, Download, ShieldCheck } from "lucide-react";
import { bookingsApi, paymentsApi } from "../../api/services";
import Loader from "../../components/Loader";
import EmptyState from "../../components/EmptyState";
import { useToast } from "../../context/ToastContext";
import { buildRiskReport } from "../../utils/riskInsights";

function downloadCsv(flags, filename) {
  const header = ["Type", "Severity", "Subject", "Detail"];
  const lines = [header.join(",")];
  flags.forEach((f) => {
    lines.push(
      [f.type, f.severity, f.subject, f.detail]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(",")
    );
  });
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export default function RiskWatch() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [report, setReport] = useState({ flags: [], highCount: 0, mediumCount: 0 });

  useEffect(() => {
    Promise.all([bookingsApi.getAll(), paymentsApi.getAll()])
      .then(([bookingsRes, paymentsRes]) => {
        setReport(buildRiskReport(bookingsRes.data || [], paymentsRes.data || []));
      })
      .catch(() => showToast("Failed to build risk report.", "error"))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDownload = () => {
    if (report.flags.length === 0) {
      showToast("Nothing to export — no flags raised.", "error");
      return;
    }
    downloadCsv(report.flags, `skybook-risk-watch-${new Date().toISOString().slice(0, 10)}.csv`);
    showToast("Risk report downloaded.");
  };

  if (loading) return <Loader label="Scanning bookings and payments..." />;

  return (
    <div>
      <div className="admin-page-header">
        <h2>Fraud &amp; Risk Watch</h2>
        <button className="btn-solid report-download-btn" onClick={handleDownload}>
          <Download size={16} /> Download Flags (CSV)
        </button>
      </div>

      <div className="stat-grid report-stat-grid">
        <div className="stat-card stat-card-c2">
          <span className="stat-card-icon"><ShieldAlert size={18} /></span>
          <span className="stat-value">{report.highCount}</span>
          <span className="stat-label">High Severity</span>
        </div>
        <div className="stat-card stat-card-c3">
          <span className="stat-card-icon"><AlertTriangle size={18} /></span>
          <span className="stat-value">{report.mediumCount}</span>
          <span className="stat-label">Medium Severity</span>
        </div>
        <div className="stat-card stat-card-c4">
          <span className="stat-card-icon"><ShieldCheck size={18} /></span>
          <span className="stat-value">{report.flags.length}</span>
          <span className="stat-label">Total Flags</span>
        </div>
      </div>

      <p className="muted" style={{ marginBottom: 16 }}>
        Rule-based checks: repeated payment failures, payments far above a flight's
        typical fare, and rapid booking bursts from the same passenger. Nothing here
        is automatically blocked — use it as a starting point for manual review.
      </p>

      {report.flags.length === 0 && (
        <EmptyState message="No risk signals detected. Everything looks normal." />
      )}

      {report.flags.length > 0 && (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Severity</th>
                <th>Subject</th>
                <th>Detail</th>
              </tr>
            </thead>
            <tbody>
              {report.flags.map((f, i) => (
                <tr key={i}>
                  <td>{f.type}</td>
                  <td>
                    <span className={`badge badge-${f.severity === "High" ? "danger" : "neutral"}`}>
                      {f.severity}
                    </span>
                  </td>
                  <td>{f.subject}</td>
                  <td>{f.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
