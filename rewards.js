// ============================================================================
// rewards.js
// Powers the Loyalty Rewards redemption center. Loyalty points themselves are
// derived server-side data (₹100 spent = 1 point, see Profile.js), but the
// backend has no "redeem" endpoint yet — so redemptions are tracked locally
// per-account (namespaced by userId) the same way saved flights / price
// alerts already are. See BACKEND_CHANGES_NEEDED.md if you'd like this synced
// server-side instead (a `Redemptions` table keyed by userId would be enough
// to lift this straight off localStorage).
// ============================================================================

const STORAGE_PREFIX = "skybook_redemptions_";

export const REWARD_CATALOG = [
  {
    id: "voucher-500",
    title: "₹500 Travel Voucher",
    description: "Instant discount on your next booking.",
    cost: 2000,
    icon: "🎟️",
    theme: "reward-teal",
  },
  {
    id: "voucher-1000",
    title: "₹1,000 Travel Voucher",
    description: "Bigger savings for your next getaway.",
    cost: 4000,
    icon: "💳",
    theme: "reward-blue",
  },
  {
    id: "baggage-10kg",
    title: "Extra 10kg Baggage",
    description: "Add extra checked baggage allowance, free.",
    cost: 1500,
    icon: "🧳",
    theme: "reward-orange",
  },
  {
    id: "seat-upgrade",
    title: "Seat Upgrade",
    description: "Upgrade to a premium seat on your next flight.",
    cost: 3500,
    icon: "💺",
    theme: "reward-purple",
  },
  {
    id: "lounge-pass",
    title: "Airport Lounge Pass",
    description: "Relax before your flight with a lounge pass.",
    cost: 5000,
    icon: "🥂",
    theme: "reward-pink",
  },
  {
    id: "priority-boarding",
    title: "Priority Boarding",
    description: "Skip the queue on your next departure.",
    cost: 1000,
    icon: "🚀",
    theme: "reward-gold",
  },
];

function storageKey(userId) {
  return `${STORAGE_PREFIX}${userId || "guest"}`;
}

export function readRedemptions(userId) {
  try {
    const raw = localStorage.getItem(storageKey(userId));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeRedemptions(userId, list) {
  localStorage.setItem(storageKey(userId), JSON.stringify(list));
}

function generateVoucherCode(rewardId) {
  const prefix = rewardId.split("-")[0].slice(0, 3).toUpperCase();
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `SKY-${prefix}-${random}`;
}

export function getRedeemedPoints(userId) {
  return readRedemptions(userId).reduce((sum, r) => sum + Number(r.cost || 0), 0);
}

export function redeemReward(userId, reward) {
  const list = readRedemptions(userId);
  const entry = {
    id: `r_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    rewardId: reward.id,
    title: reward.title,
    cost: reward.cost,
    code: generateVoucherCode(reward.id),
    redeemedAt: new Date().toISOString(),
    status: "Active",
  };
  const next = [entry, ...list];
  writeRedemptions(userId, next);
  return entry;
}
