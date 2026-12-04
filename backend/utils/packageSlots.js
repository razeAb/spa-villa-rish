const { DateTime } = require("luxon");

// Spa packages (category "group") are sold only in these fixed 3-hour windows, every day of
// the week, regardless of the opening hours set in the admin. Single treatments keep the
// automatic slots built from the opening hours.
// A package's spa part is always one 3-hour window, even when the package is longer because it
// includes the villa suite (e.g. 6 hours, or a night): the booking blocks the spa only for that
// window. The suite part is not tracked here; the owner arranges it ("subject to availability").
const PACKAGE_START_TIMES = ["10:00", "15:00", "18:00"];
const PACKAGE_DURATION_MIN = 180;
const TZ = "Asia/Jerusalem";

const isPackage = (service) => service?.category === "group";

// How long a booking of this service occupies the spa: one window for packages, the full duration otherwise.
const spaBlockMinutes = (service) => (isPackage(service) ? PACKAGE_DURATION_MIN : Number(service?.durationMin) || 0);

// True when startUtc falls exactly on one of the package start times (Israel time).
const isPackageStartTime = (startUtc) => {
  const local = DateTime.fromISO(String(startUtc), { zone: "utc" }).setZone(TZ);
  if (!local.isValid || local.second || local.millisecond) return false;
  return PACKAGE_START_TIMES.includes(local.toFormat("HH:mm"));
};

module.exports = { PACKAGE_START_TIMES, PACKAGE_DURATION_MIN, isPackage, isPackageStartTime, spaBlockMinutes, TZ };
