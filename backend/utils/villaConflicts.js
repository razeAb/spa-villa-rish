const mongoose = require("mongoose");
const { DateTime } = require("luxon");
const Service = require("../models/Service");

// The villa is also sold outside this site: the owner's calendar (villaRish /admin) keeps its own
// bookings and the Booking.com / Airbnb dates it pulls in, in the "villarish" database on the same
// cluster. A villa-stay booked here must not overlap any of them.
const VILLA_DB = process.env.VILLA_DB || "villarish";
const VILLA_SLUG = "villa-stay";
const TZ = "Asia/Jerusalem";
// A villa night runs from check-in afternoon to check-out morning.
const CHECK_IN = { hour: 15, minute: 0 };
const CHECK_OUT = { hour: 11, minute: 0 };

const isVillaService = async (serviceOrId) => {
  const service =
    serviceOrId && serviceOrId.slug !== undefined
      ? serviceOrId
      : await Service.findById(serviceOrId).select("slug").lean();
  return service?.slug === VILLA_SLUG;
};

const toInterval = (inDate, outDate) => {
  const start = DateTime.fromISO(inDate, { zone: TZ }).set(CHECK_IN);
  const out = outDate > inDate ? outDate : DateTime.fromISO(inDate, { zone: TZ }).plus({ days: 1 }).toISODate();
  const end = DateTime.fromISO(out, { zone: TZ }).set(CHECK_OUT);
  return { startUtc: start.toUTC().toJSDate(), endUtc: end.toUTC().toJSDate() };
};

// Villa stays and Booking/Airbnb blocks from the owner's calendar that overlap [startUtc, endUtc).
async function villaBusyIntervals(startUtc, endUtc) {
  const db = mongoose.connection.client.db(VILLA_DB);
  const fromDate = DateTime.fromJSDate(startUtc).setZone(TZ).minus({ days: 1 }).toISODate();
  const toDate = DateTime.fromJSDate(endUtc).setZone(TZ).plus({ days: 1 }).toISODate();
  const [bookings, blocks] = await Promise.all([
    db
      .collection("bookings")
      .find({ property: "villa", status: "confirmed", check_in: { $lt: toDate }, check_out: { $gt: fromDate } })
      .project({ check_in: 1, check_out: 1 })
      .toArray(),
    db
      .collection("external_blocks")
      .find({ property: "villa", start_date: { $lt: toDate }, end_date: { $gt: fromDate } })
      .project({ start_date: 1, end_date: 1 })
      .toArray(),
  ]);
  return [
    ...bookings.map((b) => toInterval(b.check_in, b.check_out)),
    ...blocks.map((b) => toInterval(b.start_date, b.end_date)),
  ].filter((iv) => iv.startUtc < endUtc && iv.endUtc > startUtc);
}

// True when serviceId is the villa stay and the villa is taken in the owner's calendar.
async function villaClash(serviceId, startUtc, endUtc) {
  if (!(await isVillaService(serviceId))) return false;
  return (await villaBusyIntervals(startUtc, endUtc)).length > 0;
}

module.exports = { isVillaService, villaBusyIntervals, villaClash };
