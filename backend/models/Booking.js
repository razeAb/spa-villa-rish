const mongoose = require("mongoose");

const BookingSchema = new mongoose.Schema(
  {
    serviceId: { type: mongoose.Schema.Types.ObjectId, ref: "Service", required: true },
    customerName: { type: String, required: true },
    phone: { type: String, required: true },
    customerEmail: {
      type: String,
      required: function requiredEmail() {
        // Require email for paid bookings; allow optional for admin/manual ("none")
        return this.paymentStatus !== "none";
      },
    },
    marketingOptIn: { type: Boolean, default: false },
    startUtc: { type: Date, required: true }, // תאריך-שעה ב-UTC
    endUtc: { type: Date, required: true },
    status: { type: String, enum: ["pending", "confirmed", "done", "canceled"], default: "confirmed" },
    note: { type: String, default: "" },
    lang: { type: String, default: "he" }, // language of the customer's emails
    // Self-service cancellation (see utils/selfCancel.js). Only the token's hash is kept.
    cancelTokenHash: { type: String, index: { unique: true, sparse: true } },
    cancelLockedAt: { type: Date }, // set while a customer cancellation/refund is in progress
    canceledAt: { type: Date },
    canceledBy: { type: String, enum: ["customer", "admin"] },
    paymentId: { type: mongoose.Schema.Types.ObjectId, ref: "Payment" },
    paymentStatus: { type: String, enum: ["authorized", "captured", "refunded", "failed", "none"], default: "none" },
    totalAmount: { type: Number, default: 0 },
    participants: { type: Number, default: 0 }, // set for per-participant packages; 0 = not applicable
    currency: { type: String, default: "ILS" },
    addOns: {
      type: [
        {
          addOnId: { type: String, default: "" },
          title: { type: String, default: "" },
          description: { type: String, default: "" },
          priceAmount: { type: Number, default: 0 },
          durationMin: { type: Number, default: 0 },
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

BookingSchema.index({ startUtc: 1, endUtc: 1, serviceId: 1 });

module.exports = mongoose.model("Booking", BookingSchema);
