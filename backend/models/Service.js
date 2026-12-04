const mongoose = require("mongoose");

const LocalizedCopySchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: "" },
    typeLabel: { type: String, default: "" },
    priceDisplay: { type: String, default: "" },
  },
  { _id: false }
);

const AddOnSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: "" },
    priceAmount: { type: Number, required: true },
    durationMin: { type: Number, default: 0 },
  },
  { _id: true }
);

const ServiceSchema = new mongoose.Schema(
  {
    slug: { type: String, unique: true, index: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    typeLabel: { type: String, default: "" },
    category: { type: String, enum: ["massage", "group", "other"], default: "massage" },
    durationMin: { type: Number, required: true },
    priceAmount: { type: Number, required: true },
    priceCurrency: { type: String, default: "ILS" },
    priceDisplay: { type: String, default: "" },
    translations: {
      en: { type: LocalizedCopySchema },
      he: { type: LocalizedCopySchema },
      ar: { type: LocalizedCopySchema },
      ru: { type: LocalizedCopySchema },
    },
    addOns: { type: [AddOnSchema], default: [] },
    // Per-participant pricing (see utils/participants.js): 0 = off (one price for the booking).
    minParticipants: { type: Number, default: 0 },
    maxParticipants: { type: Number, default: 0 }, // 0 = no limit set (capped in code)
    isActive: { type: Boolean, default: true },
    heroImage: { type: String, default: "" },
    featured: { type: Boolean, default: false },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Service", ServiceSchema);
