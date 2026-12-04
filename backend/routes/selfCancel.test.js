const { test, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const path = require("path");
const express = require("express");
const { newCancelToken } = require("../utils/selfCancel");

// Stub the models, refunds and mailer so the route runs without MongoDB, Hyp or SMTP.
const DAY = 24 * 60 * 60 * 1000;
let bookings = [];
let refunds = [];
let refundShouldFail = false;
let emails = [];

const matches = (doc, filter) =>
  Object.entries(filter).every(([key, cond]) => {
    if (key === "$or") return cond.some((f) => matches(doc, f));
    const value = doc[key];
    if (cond && typeof cond === "object" && !(cond instanceof Date)) {
      if ("$ne" in cond) return value !== cond.$ne;
      if ("$lt" in cond) return value != null && value < cond.$lt;
    }
    if (cond === null) return value == null;
    return value === cond;
  });

const applyUpdate = (doc, update) => {
  for (const [key, value] of Object.entries(update)) {
    if (key === "$unset") Object.keys(value).forEach((k) => delete doc[k]);
    else doc[key] = value;
  }
  return doc;
};

const stub = (rel, exports) => {
  const file = require.resolve(path.join(__dirname, rel));
  require.cache[file] = { id: file, filename: file, loaded: true, exports };
};

stub("../models/Booking", {
  findOne: async (filter) => bookings.find((b) => matches(b, filter)) || null,
  findOneAndUpdate: async (filter, update) => {
    const doc = bookings.find((b) => matches(b, filter));
    return doc ? applyUpdate(doc, update) : null;
  },
  findByIdAndUpdate: async (id, update) => {
    const doc = bookings.find((b) => b._id === id);
    return doc ? applyUpdate(doc, update) : null;
  },
  updateOne: async (filter, update) => {
    const doc = bookings.find((b) => matches(b, filter));
    if (doc) applyUpdate(doc, update);
  },
});
stub("../models/Service", { findById: () => ({ lean: async () => ({ title: "Package", translations: { he: { title: "חבילה" } } }) }) });
stub("../utils/refunds", {
  refundBookingPayment: async (paymentId) => {
    if (refundShouldFail) throw new Error("Hyp down");
    refunds.push(paymentId);
  },
});
stub("../utils/mailer", {
  sendCustomerCancellation: async (b) => emails.push(["customer", b._id]),
  sendAdminCancellationNotice: async (b) => emails.push(["admin", b._id]),
});

const app = express();
app.use(express.json());
app.use("/api/self-cancel", require("./selfCancel"));

const call = async (method, token) => {
  const server = app.listen(0);
  try {
    const res = await fetch(`http://127.0.0.1:${server.address().port}/api/self-cancel/${token}`, { method });
    return { status: res.status, body: await res.json() };
  } finally {
    server.close();
  }
};

const addBooking = (daysAhead, extra = {}) => {
  const { token, hash } = newCancelToken();
  const booking = {
    _id: `b${bookings.length + 1}`,
    serviceId: "s1",
    customerName: "Dana Levi",
    phone: "0501234567",
    customerEmail: "dana@example.com",
    startUtc: new Date(Date.now() + daysAhead * DAY),
    status: "confirmed",
    paymentId: "p1",
    paymentStatus: "captured",
    totalAmount: 500,
    currency: "ILS",
    note: "",
    cancelTokenHash: hash,
    ...extra,
  };
  bookings.push(booking);
  return { token, booking };
};

beforeEach(() => {
  bookings = [];
  refunds = [];
  emails = [];
  refundShouldFail = false;
});

test("shows a cancelable booking without contact details", async () => {
  const { token } = addBooking(14);
  const { status, body } = await call("GET", token);
  assert.equal(status, 200);
  assert.equal(body.status, "cancelable");
  assert.equal(body.firstName, "Dana");
  assert.equal(body.phone, undefined);
  assert.equal(body.customerEmail, undefined);
});

test("cancels two weeks ahead: refunds, frees the slot, emails both sides", async () => {
  const { token, booking } = addBooking(14);
  const { status, body } = await call("POST", token);
  assert.equal(status, 200);
  assert.equal(body.status, "canceled");
  assert.equal(body.refunded, true);
  assert.equal(booking.status, "canceled");
  assert.equal(booking.canceledBy, "customer");
  assert.equal(booking.cancelLockedAt, undefined);
  assert.deepEqual(refunds, ["p1"]);
  assert.equal(emails.length, 2);
});

test("a second click does not refund twice", async () => {
  const { token } = addBooking(14);
  await call("POST", token);
  const again = await call("POST", token);
  assert.equal(again.status, 200);
  assert.equal(again.body.status, "canceled");
  assert.deepEqual(refunds, ["p1"]);
});

test("inside the 3-day window: refused, nothing refunded", async () => {
  const { token, booking } = addBooking(2);
  const view = await call("GET", token);
  assert.equal(view.body.status, "too_late");
  const { status, body } = await call("POST", token);
  assert.equal(status, 403);
  assert.equal(body.error, "too_late");
  assert.equal(booking.status, "confirmed");
  assert.equal(booking.cancelLockedAt, undefined);
  assert.deepEqual(refunds, []);
});

test("failed refund leaves the booking active and retryable", async () => {
  const { token, booking } = addBooking(14);
  refundShouldFail = true;
  const failed = await call("POST", token);
  assert.equal(failed.status, 502);
  assert.equal(booking.status, "confirmed");
  assert.equal(booking.cancelLockedAt, undefined);
  refundShouldFail = false;
  const retry = await call("POST", token);
  assert.equal(retry.body.status, "canceled");
});

test("a cancellation already in progress is not run again", async () => {
  const { token } = addBooking(14, { cancelLockedAt: new Date() });
  const { status, body } = await call("POST", token);
  assert.equal(status, 409);
  assert.equal(body.error, "in_progress");
  assert.deepEqual(refunds, []);
});

test("unknown or malformed tokens get 404", async () => {
  addBooking(14);
  assert.equal((await call("GET", newCancelToken().token)).status, 404);
  assert.equal((await call("POST", "short")).status, 404);
});
