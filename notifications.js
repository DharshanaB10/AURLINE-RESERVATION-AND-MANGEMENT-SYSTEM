// ============================================================================
// notifications.js
// Email notifications, frontend-only for now (no mail server on the backend
// yet — see BACKEND_CHANGES_NEEDED.md). This keeps two things in
// localStorage, scoped per user:
//   - which categories of email the user wants ("preferences")
//   - a small log of the "emails" that would have been sent ("inbox"), so
//     the feature is demonstrable end-to-end without a real mail service.
// ============================================================================

const PREFS_KEY = "skybook_email_prefs";
const LOG_KEY = "skybook_email_log";
const MAX_LOG = 25;

export const EMAIL_CATEGORIES = [
  {
    key: "bookingConfirmation",
    label: "Booking confirmations",
    description: "Get a copy of your itinerary whenever a booking is confirmed.",
  },
  {
    key: "cancellationRefund",
    label: "Cancellations & refunds",
    description: "Know the moment a cancellation or refund is processed.",
  },
  {
    key: "flightStatus",
    label: "Flight status & gate changes",
    description: "Delays, gate changes, and boarding alerts for upcoming trips.",
  },
  {
    key: "priceAlerts",
    label: "Price drop alerts",
    description: "Get notified when a tracked route hits your target price.",
  },
  {
    key: "promotions",
    label: "Offers & promotions",
    description: "Occasional fare sales and SkyBook news.",
  },
];

const DEFAULT_PREFS = EMAIL_CATEGORIES.reduce((acc, c) => {
  // Promotions default to off; everything transactional defaults to on.
  acc[c.key] = c.key !== "promotions";
  return acc;
}, {});

function keyFor(base, userId) {
  return userId ? `${base}_${userId}` : base;
}

export function getEmailPreferences(userId) {
  try {
    const raw = localStorage.getItem(keyFor(PREFS_KEY, userId));
    return raw ? { ...DEFAULT_PREFS, ...JSON.parse(raw) } : { ...DEFAULT_PREFS };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function saveEmailPreferences(userId, prefs) {
  localStorage.setItem(keyFor(PREFS_KEY, userId), JSON.stringify(prefs));
  return prefs;
}

export function getEmailLog(userId) {
  try {
    const raw = localStorage.getItem(keyFor(LOG_KEY, userId));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/**
 * Simulates sending an email: respects the user's category preference and
 * appends to their local inbox log. Returns { sent, entry } so callers can
 * show an accurate toast either way.
 */
export function sendEmailNotification(userId, { category, to, subject, body }) {
  const prefs = getEmailPreferences(userId);
  const entry = {
    id: `mail_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    category,
    to,
    subject,
    body,
    sentAt: new Date().toISOString(),
  };

  const allowed = prefs[category] !== false;
  if (allowed) {
    const log = [entry, ...getEmailLog(userId)].slice(0, MAX_LOG);
    localStorage.setItem(keyFor(LOG_KEY, userId), JSON.stringify(log));
  }

  return { sent: allowed, entry };
}

export function categoryLabel(key) {
  return EMAIL_CATEGORIES.find((c) => c.key === key)?.label || key;
}
