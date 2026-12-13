const express = require("express");
const { isDbConnected } = require("../config/db");
const SosAlert = require("../models/SosAlert");

const router = express.Router();

// Fallback in-memory storage when MongoDB is unavailable
let memorySosHistory = [];

function normalizeAlert(doc) {
  return {
    id: doc._id ? String(doc._id) : doc.id,
    user: doc.user || "Anonymous",
    location: doc.location || "Unknown Location",
    latitude: doc.latitude ?? null,
    longitude: doc.longitude ?? null,
    triggerMethod: doc.triggerMethod || "manual",
    status: doc.status || "Emergency Alert Sent",
    time: doc.time || new Date(doc.createdAt || Date.now()).toLocaleString(),
  };
}

// Trigger SOS
router.post("/trigger", async (req, res) => {
  try {
    const { user, location, latitude, longitude, triggerMethod } = req.body;

    const payload = {
      user: user || "Anonymous",
      location: location || "Unknown Location",
      latitude: typeof latitude === "number" ? latitude : null,
      longitude: typeof longitude === "number" ? longitude : null,
      triggerMethod: triggerMethod === "voice" ? "voice" : "manual",
      status: "Emergency Alert Sent",
      time: new Date().toLocaleString(),
    };

    if (isDbConnected()) {
      const created = await SosAlert.create(payload);
      const sos = normalizeAlert(created);
      return res.status(200).json({
        success: true,
        message: "SOS Triggered Successfully",
        data: sos,
      });
    }

    const sos = {
      id: Date.now(),
      ...payload,
    };
    memorySosHistory.unshift(sos);

    return res.status(200).json({
      success: true,
      message: "SOS Triggered Successfully",
      data: sos,
    });
  } catch (error) {
    console.error("SOS trigger error:", error);
    return res.status(500).json({ success: false, message: "Failed to record SOS alert." });
  }
});

// Resolve / Cancel SOS entry
router.patch("/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const nextStatus = status || "Marked Safe";

    if (isDbConnected()) {
      const updated = await SosAlert.findByIdAndUpdate(id, { status: nextStatus }, { new: true }).catch(() => null);
      if (updated) {
        return res.json({ success: true, data: normalizeAlert(updated) });
      }
    }

    memorySosHistory = memorySosHistory.map((item) =>
      String(item.id) === String(id) ? { ...item, status: nextStatus } : item
    );
    return res.json({ success: true });
  } catch (error) {
    console.error("SOS status update error:", error);
    return res.status(500).json({ success: false, message: "Failed to update SOS status." });
  }
});

// View SOS History
router.get("/history", async (req, res) => {
  try {
    if (isDbConnected()) {
      const alerts = await SosAlert.find().sort({ createdAt: -1 }).limit(25).lean();
      return res.json({
        success: true,
        totalAlerts: alerts.length,
        data: alerts.map(normalizeAlert),
      });
    }

    return res.json({
      success: true,
      totalAlerts: memorySosHistory.length,
      data: memorySosHistory,
    });
  } catch (error) {
    console.error("SOS history error:", error);
    return res.status(500).json({ success: false, message: "Failed to load SOS history." });
  }
});

module.exports = router;
