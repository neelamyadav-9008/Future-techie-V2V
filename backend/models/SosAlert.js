const mongoose = require("mongoose");

const sosAlertSchema = new mongoose.Schema(
  {
    user: { type: String, default: "Anonymous" },
    location: { type: String, default: "Unknown Location" },
    latitude: { type: Number, default: null },
    longitude: { type: Number, default: null },
    triggerMethod: { type: String, enum: ["manual", "voice"], default: "manual" },
    status: { type: String, default: "Emergency Alert Sent" },
    time: { type: String, default: () => new Date().toLocaleString() },
  },
  { timestamps: true }
);

module.exports = mongoose.models.SosAlert || mongoose.model("SosAlert", sosAlertSchema);
