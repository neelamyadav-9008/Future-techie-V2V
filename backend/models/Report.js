const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["unsafe", "safe"], default: "unsafe" },
    category: { type: String, default: "Safety Concern", trim: true },
    location: { type: String, default: "Pinned Location", trim: true },
    description: { type: String, required: true, trim: true },
    severity: { type: String, enum: ["Low", "Medium", "High", "Safe"], default: "Medium" },
    position: {
      type: [Number],
      default: undefined,
    },
    reportedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Report || mongoose.model("Report", reportSchema);
