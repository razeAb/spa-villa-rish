const { test } = require("node:test");
const assert = require("node:assert/strict");
const { DateTime } = require("luxon");
const { generateFixedSlotsForDate } = require("./availability");
const { PACKAGE_START_TIMES, PACKAGE_DURATION_MIN, isPackage, isPackageStartTime, spaBlockMinutes } = require("./packageSlots");

const TZ = "Asia/Jerusalem";
// A Saturday well in the future (opening hours would otherwise close at 15:00).
const DATE = DateTime.now().setZone(TZ).plus({ days: 30 }).set({ weekday: 6 }).toISODate();
const at = (time) => DateTime.fromISO(`${DATE}T${time}`, { zone: TZ }).toUTC().toJSDate();
const slots = (existing = []) =>
  generateFixedSlotsForDate({ dateISO: DATE, tz: TZ, startTimes: PACKAGE_START_TIMES, durationMin: PACKAGE_DURATION_MIN, existingBookingsUtc: existing });

test("offers 10–13, 15–18 and 18–21 on any day, Saturday included", () => {
  const result = slots();
  assert.deepEqual(result.map((s) => s.label), ["10:00", "15:00", "18:00"]);
  const ends = result.map((s) => DateTime.fromISO(s.endUtc).setZone(TZ).toFormat("HH:mm"));
  assert.deepEqual(ends, ["13:00", "18:00", "21:00"]);
});

test("back-to-back windows: a 15–18 booking leaves 18–21 open", () => {
  const result = slots([{ startUtc: at("15:00"), endUtc: at("18:00") }]);
  assert.deepEqual(result.map((s) => s.label), ["10:00", "18:00"]);
});

test("a treatment inside a window blocks only that window", () => {
  const result = slots([{ startUtc: at("11:00"), endUtc: at("12:00") }]);
  assert.deepEqual(result.map((s) => s.label), ["15:00", "18:00"]);
});

test("a treatment in the 13–15 gap blocks nothing", () => {
  const result = slots([{ startUtc: at("13:00"), endUtc: at("14:00") }]);
  assert.equal(result.length, 3);
});

test("past windows are not offered", () => {
  const today = DateTime.now().setZone(TZ).toISODate();
  const result = generateFixedSlotsForDate({ dateISO: today, tz: TZ, startTimes: PACKAGE_START_TIMES, durationMin: 180 });
  for (const s of result) assert.ok(new Date(s.startUtc) > new Date());
});

test("checkout accepts only the package start times", () => {
  assert.equal(isPackageStartTime(at("10:00").toISOString()), true);
  assert.equal(isPackageStartTime(at("18:00").toISOString()), true);
  assert.equal(isPackageStartTime(at("11:00").toISOString()), false);
  assert.equal(isPackageStartTime(at("15:30").toISOString()), false);
  assert.equal(isPackageStartTime("not a date"), false);
});

test("packages are the group category only", () => {
  assert.equal(isPackage({ category: "group" }), true);
  assert.equal(isPackage({ category: "massage" }), false);
  assert.equal(isPackage({ category: "other" }), false);
});

test("packages that include the suite still block the spa for one 3-hour window", () => {
  // As in the live data: 3h spa + 3h suite (360) and 3h spa + a night (1440).
  assert.equal(spaBlockMinutes({ category: "group", durationMin: 360 }), 180);
  assert.equal(spaBlockMinutes({ category: "group", durationMin: 1440 }), 180);
  assert.equal(spaBlockMinutes({ category: "group", durationMin: 180 }), 180);
  // Treatments and the villa stay keep their full duration.
  assert.equal(spaBlockMinutes({ category: "massage", durationMin: 45 }), 45);
  assert.equal(spaBlockMinutes({ category: "other", durationMin: 1440 }), 1440);
});

test("an 18:00 package with the suite leaves the next day's windows free", () => {
  const nextDay = DateTime.fromISO(DATE, { zone: TZ }).plus({ days: 1 }).toISODate();
  const at18 = at("18:00");
  const booking = { startUtc: at18, endUtc: new Date(at18.getTime() + spaBlockMinutes({ category: "group", durationMin: 1440 }) * 60000) };
  const next = generateFixedSlotsForDate({ dateISO: nextDay, tz: TZ, startTimes: PACKAGE_START_TIMES, durationMin: PACKAGE_DURATION_MIN, existingBookingsUtc: [booking] });
  assert.deepEqual(next.map((s) => s.label), ["10:00", "15:00", "18:00"]);
});
