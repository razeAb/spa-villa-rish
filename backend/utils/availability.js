const { DateTime, Interval } = require("luxon");

// יוצר סלוטים לתאריך לפי שעות פתיחה, משך טיפול ובאפר, בלי התנגשויות
function generateSlotsForDate({
  dateISO,
  tz = "Asia/Jerusalem",
  serviceDurationMin,
  bufferMin,
  slotStepMin,
  openingSpec,
  existingBookingsUtc = [],
}) {
  const day = DateTime.fromISO(dateISO, { zone: tz }).startOf("day");
  const open = day.set({
    hour: parseInt(openingSpec.open.split(":")[0], 10),
    minute: parseInt(openingSpec.open.split(":")[1], 10),
  });
  const close = day.set({
    hour: parseInt(openingSpec.close.split(":")[0], 10),
    minute: parseInt(openingSpec.close.split(":")[1], 10),
  });
  const serviceWithBuffer = serviceDurationMin + (bufferMin || 0);

  const existingIntervals = existingBookingsUtc.map((b) =>
    Interval.fromDateTimes(DateTime.fromJSDate(b.startUtc).toUTC(), DateTime.fromJSDate(b.endUtc).toUTC())
  );

  const now = DateTime.now();
  let slots = [];
  for (let t = open; t < close; t = t.plus({ minutes: slotStepMin })) {
    const start = t;
    const end = t.plus({ minutes: serviceWithBuffer });
    if (end > close) break;
    if (start <= now) continue; // already started or passed

    const startUtc = start.toUTC();
    const endUtc = end.toUTC();
    const candidate = Interval.fromDateTimes(startUtc, endUtc);

    const overlaps = existingIntervals.some((iv) => iv.overlaps(candidate));
    if (!overlaps) {
      slots.push({
        label: start.toFormat("HH:mm"),
        startUtc: startUtc.toISO(),
        endUtc: endUtc.toISO(),
      });
    }
  }
  return slots;
}

// Slots that start only at the given times (e.g. the fixed package windows), with no buffer:
// back-to-back windows such as 15:00–18:00 and 18:00–21:00 must both stay bookable.
function generateFixedSlotsForDate({ dateISO, tz = "Asia/Jerusalem", startTimes, durationMin, existingBookingsUtc = [] }) {
  const day = DateTime.fromISO(dateISO, { zone: tz }).startOf("day");
  const existingIntervals = existingBookingsUtc.map((b) =>
    Interval.fromDateTimes(DateTime.fromJSDate(b.startUtc).toUTC(), DateTime.fromJSDate(b.endUtc).toUTC())
  );
  const now = DateTime.now();
  return startTimes
    .map((time) => {
      const [hour, minute] = time.split(":").map((n) => parseInt(n, 10));
      const start = day.set({ hour, minute });
      const end = start.plus({ minutes: durationMin });
      return { start, end };
    })
    .filter(({ start }) => start > now)
    .filter(({ start, end }) => !existingIntervals.some((iv) => iv.overlaps(Interval.fromDateTimes(start.toUTC(), end.toUTC()))))
    .map(({ start, end }) => ({ label: start.toFormat("HH:mm"), startUtc: start.toUTC().toISO(), endUtc: end.toUTC().toISO() }));
}

module.exports = { generateSlotsForDate, generateFixedSlotsForDate };
