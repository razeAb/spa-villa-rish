const crypto = require("crypto");
const { DateTime } = require("luxon");

// Customers may cancel online, with a full refund, up to this many days before the appointment.
// Keep in sync with CANCELLATION_DAYS in frontend/src/data/legal.js.
const CANCELLATION_DAYS = 3;

// The link carries the raw token; only its hash is stored, so a database leak can't cancel bookings.
const newCancelToken = () => {
  const token = crypto.randomBytes(24).toString("base64url");
  return { token, hash: hashCancelToken(token) };
};

const hashCancelToken = (token) => crypto.createHash("sha256").update(String(token)).digest("hex");

const isWellFormedToken = (token) => typeof token === "string" && /^[A-Za-z0-9_-]{32}$/.test(token);

const cancelDeadline = (startUtc) => DateTime.fromJSDate(startUtc).minus({ days: CANCELLATION_DAYS });

const canSelfCancel = (booking, now = DateTime.now()) => now < cancelDeadline(booking.startUtc);

// Where the website lives. SITE_URL wins; otherwise the origin the booking was paid from.
const siteBaseUrl = (origin) => {
  const candidate = process.env.SITE_URL || origin || "";
  try {
    const url = new URL(candidate);
    if (url.protocol !== "https:" && url.protocol !== "http:") return "";
    return url.origin;
  } catch {
    return "";
  }
};

const cancelUrl = (base, token) => (base && token ? `${base}/booking/cancel/${token}` : "");

module.exports = {
  CANCELLATION_DAYS,
  newCancelToken,
  hashCancelToken,
  isWellFormedToken,
  cancelDeadline,
  canSelfCancel,
  siteBaseUrl,
  cancelUrl,
};
