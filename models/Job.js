const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema({
  job_id: String,
  status: {
    type: String,
    enum: ["pending", "processing", "completed", "failed"],
    default: "pending",
  },
  total: Number,
  processed: Number,
  success: Number,
  failed: Number,
  errors: [String],
});

module.exports = mongoose.model("Job", jobSchema);
