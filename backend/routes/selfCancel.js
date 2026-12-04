const express = require("express");
const Booking = require("../models/Booking");
const Service = require("../models/Service");
const { refundBookingPayment } = require("../utils/refunds");
const { sendCustomerCancellation, sendAdminCancellationNotice } = require("../utils/mailer");
const {
  CANCELLATION_DAYS,
  hashCancelToken,
  isWellFormedToken,
  cancelDeadline,
  canSelfCancel,
} = require("../utils/selfCancel");

// Public: the customer opens the link from their confirmation email.
// The token is the only credential, so responses never include phone or email.
const router = express.Router();

// A lock older than this belongs to a request that died midway, so it may be retaken.
const STALE_LOCK_MS = 2 * 60 * 1000;

const findByToken = (token) => (isWellFormedToken(token) ? Booking.findOne({ cancelTokenHash: hashCancelToken(token) }) : null);

const serviceTitles = (service) => ({
  he: service?.translations?.he?.title || service?.title || "",
  en: service?.translations?.en?.title || service?.title || "",
  ar: service?.translations?.ar?.title || service?.translations?.en?.title || service?.title || "",
  ru: service?.translations?.ru?.title || service?.translations?.en?.title || service?.title || "",
});

const publicView = (booking, service) => {
  const canceled = booking.status === "canceled";
  const past = booking.startUtc <= new Date();
  return {
    reference: String(booking._id).slice(-8).toUpperCase(),
    firstName: String(booking.customerName || "").trim().split(/\s+/)[0] || "",
    serviceTitle: serviceTitles(service),
    startUtc: booking.startUtc,
    total: booking.totalAmount,
    currency: booking.currency,
    status: canceled ? "canceled" : past ? "past" : canSelfCancel(booking) ? "cancelable" : "too_late",
    refunded: booking.paymentStatus === "refunded",
    deadlineUtc: cancelDeadline(booking.startUtc).toJSDate(),
    cancellationDays: CANCELLATION_DAYS,
  };
};

router.get("/:token", async (req, res) => {
  try {
    const booking = await findByToken(req.params.token);
    if (!booking) return res.status(404).json({ error: "not_found" });
    const service = await Service.findById(booking.serviceId).lean();
    res.json(publicView(booking, service));
  } catch (err) {
    console.error("Self-cancel lookup failed:", err);
    res.status(500).json({ error: "server_error" });
  }
});

router.post("/:token", async (req, res) => {
  if (!isWellFormedToken(req.params.token)) return res.status(404).json({ error: "not_found" });
  const tokenHash = hashCancelToken(req.params.token);
  let booking;
  try {
    // Claim the booking atomically so a double click can't refund twice.
    booking = await Booking.findOneAndUpdate(
      {
        cancelTokenHash: tokenHash,
        status: { $ne: "canceled" },
        $or: [{ cancelLockedAt: null }, { cancelLockedAt: { $lt: new Date(Date.now() - STALE_LOCK_MS) } }],
      },
      { cancelLockedAt: new Date() },
      { new: true }
    );

    if (!booking) {
      const existing = await Booking.findOne({ cancelTokenHash: tokenHash });
      if (!existing) return res.status(404).json({ error: "not_found" });
      if (existing.status === "canceled") {
        const service = await Service.findById(existing.serviceId).lean();
        return res.json(publicView(existing, service));
      }
      return res.status(409).json({ error: "in_progress" });
    }

    const release = () => Booking.updateOne({ _id: booking._id }, { $unset: { cancelLockedAt: 1 } });

    if (!canSelfCancel(booking)) {
      await release();
      return res.status(403).json({ error: booking.startUtc <= new Date() ? "past" : "too_late" });
    }

    if (booking.paymentId && booking.paymentStatus !== "refunded") {
      try {
        await refundBookingPayment(booking.paymentId);
      } catch (err) {
        console.error(`Self-cancel refund failed for booking ${booking._id}:`, err.message);
        await release();
        return res.status(502).json({ error: "refund_failed" });
      }
    }

    const note = [booking.note, "בוטל על ידי הלקוח דרך קישור הביטול"].filter(Boolean).join(" · ");
    const saved = await Booking.findByIdAndUpdate(
      booking._id,
      {
        status: "canceled",
        paymentStatus: booking.paymentId ? "refunded" : booking.paymentStatus,
        canceledAt: new Date(),
        canceledBy: "customer",
        note,
        $unset: { cancelLockedAt: 1 },
      },
      { new: true }
    );

    const service = await Service.findById(saved.serviceId).lean();
    const lang = saved.lang === "en" ? "en" : "he";
    sendCustomerCancellation(saved, serviceTitles(service)[lang], lang).catch(console.error);
    sendAdminCancellationNotice(saved, serviceTitles(service).he).catch(console.error);

    res.json(publicView(saved, service));
  } catch (err) {
    console.error("Self-cancel failed:", err);
    if (booking) await Booking.updateOne({ _id: booking._id }, { $unset: { cancelLockedAt: 1 } }).catch(() => {});
    res.status(500).json({ error: "server_error" });
  }
});

module.exports = router;
