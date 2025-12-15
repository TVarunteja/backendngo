const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema(
  {
    ngo_id: {
      type: String,
      required: true,
      trim: true,
    },

    month: {
      type: String, // format: YYYY-MM
      required: true,
    },

    people_helped: {
      type: Number,
      required: true,
      min: 0,
    },

    events_conducted: {
      type: Number,
      required: true,
      min: 0,
    },

    funds_utilized: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    timestamps: true, // createdAt, updatedAt
  }
);

/**
 * ✅ IMPORTANT: Idempotency
 * Prevent same NGO from submitting twice for same month
 */
reportSchema.index({ ngo_id: 1, month: 1 }, { unique: true });

const Report = mongoose.model("Report", reportSchema);

module.exports = Report;
