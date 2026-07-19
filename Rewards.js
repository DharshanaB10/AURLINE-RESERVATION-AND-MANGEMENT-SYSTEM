import { useEffect, useMemo, useState } from "react";
import { Gift, Copy, Download, Sparkles, Award } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { bookingsApi } from "../api/services";
import Loader from "../components/Loader";
import ConfirmDialog from "../components/ConfirmDialog";
import EmptyState from "../components/EmptyState";
import {
  REWARD_CATALOG, readRedemptions, redeemReward,
} from "../utils/rewards";
import "./Rewards.css";

function downloadVouchersCsv(redemptions, filename) {
  const header = ["Voucher Code", "Reward", "Points Used", "Redeemed On", "Status"];
  const lines = [header.join(",")];
  redemptions.forEach((r) => {
    lines.push(
      [r.code, r.title, r.cost, new Date(r.redeemedAt).toLocaleString(), r.status]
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

export default function Rewards() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [totalPoints, setTotalPoints] = useState(0);
  const [redemptions, setRedemptions] = useState([]);
  const [pendingReward, setPendingReward] = useState(null);

  useEffect(() => {
    if (!user) return;

    setRedemptions(readRedemptions(user.userId));

    bookingsApi
      .getByUser(user.userId)
      .then((res) => {
        const bookings = res.data || [];
        const totalSpent = bookings
          .filter((b) => b.bookingStatus !== "Cancelled")
          .reduce((sum, b) => sum + Number(b.totalAmount || 0), 0);
        setTotalPoints(Math.floor(totalSpent / 100));
      })
      .catch(() => setTotalPoints(0))
      .finally(() => setLoading(false));
  }, [user]);

  const redeemedPoints = useMemo(
    () => redemptions.reduce((sum, r) => sum + Number(r.cost || 0), 0),
    [redemptions]
  );
  const availablePoints = Math.max(0, totalPoints - redeemedPoints);

  const handleRedeem = () => {
    if (!pendingReward) return;
    const entry = redeemReward(user.userId, pendingReward);
    setRedemptions((prev) => [entry, ...prev]);
    showToast(`Redeemed! Your code is ${entry.code}`);
    setPendingReward(null);
  };

  const handleCopy = (code) => {
    navigator.clipboard?.writeText(code);
    showToast("Voucher code copied to clipboard.");
  };

  const handleDownloadAll = () => {
    if (redemptions.length === 0) {
      showToast("You haven't redeemed any rewards yet.", "error");
      return;
    }
    downloadVouchersCsv(redemptions, `skybook-vouchers-${new Date().toISOString().slice(0, 10)}.csv`);
    showToast("Vouchers downloaded successfully.");
  };

  if (loading) return <Loader label="Loading your rewards..." />;

  return (
    <div className="rewards-page">
      <div className="rewards-header">
        <div>
          <h2><Gift size={22} style={{ verticalAlign: "-4px" }} /> Rewards Center</h2>
          <p className="muted">Turn your loyalty points into real travel perks.</p>
        </div>
        <div className="rewards-balance-card">
          <span className="rewards-balance-label"><Sparkles size={14} /> Available Points</span>
          <span className="rewards-balance-value">{availablePoints.toLocaleString()}</span>
          <span className="rewards-balance-sub">{totalPoints.toLocaleString()} earned · {redeemedPoints.toLocaleString()} redeemed</span>
        </div>
      </div>

      <div className="reward-grid">
        {REWARD_CATALOG.map((reward) => {
          const canAfford = availablePoints >= reward.cost;
          return (
            <div className={`reward-card ${reward.theme}`} key={reward.id}>
              <div className="reward-icon">{reward.icon}</div>
              <h3>{reward.title}</h3>
              <p>{reward.description}</p>
              <div className="reward-cost">{reward.cost.toLocaleString()} pts</div>
              <button
                className="btn-solid full-width"
                disabled={!canAfford}
                onClick={() => setPendingReward(reward)}
              >
                {canAfford ? "Redeem" : "Not Enough Points"}
              </button>
            </div>
          );
        })}
      </div>

      <div className="card-panel rewards-history">
        <div className="admin-page-header">
          <h4><Award size={18} style={{ verticalAlign: "-3px" }} /> My Redemptions</h4>
          <button className="btn-outline btn-sm" onClick={handleDownloadAll}>
            <Download size={14} /> Download All (CSV)
          </button>
        </div>

        {redemptions.length === 0 && <EmptyState message="No redemptions yet — redeem a reward above to see it here." />}

        {redemptions.length > 0 && (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Voucher Code</th>
                  <th>Reward</th>
                  <th>Points Used</th>
                  <th>Redeemed On</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {redemptions.map((r) => (
                  <tr key={r.id}>
                    <td><code>{r.code}</code></td>
                    <td>{r.title}</td>
                    <td>{r.cost.toLocaleString()}</td>
                    <td>{new Date(r.redeemedAt).toLocaleString()}</td>
                    <td><span className="badge badge-success">{r.status}</span></td>
                    <td>
                      <button className="btn-outline btn-sm" onClick={() => handleCopy(r.code)}>
                        <Copy size={13} /> Copy
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {pendingReward && (
        <ConfirmDialog
          message={`Redeem "${pendingReward.title}" for ${pendingReward.cost.toLocaleString()} points? This cannot be undone.`}
          onConfirm={handleRedeem}
          onCancel={() => setPendingReward(null)}
        />
      )}
    </div>
  );
}
