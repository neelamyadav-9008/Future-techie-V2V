const express = require("express");
const { isDbConnected } = require("../config/db");
const Report = require("../models/Report");

const router = express.Router();

// Fallback in-memory storage when MongoDB is unavailable
let memoryReports = [];

function normalizeReport(doc) {
  return {
    id: doc._id ? String(doc._id) : doc.id,
    type: doc.type || "unsafe",
    category: doc.category || "Safety Concern",
    location: doc.location || "Pinned Location",
    description: doc.description,
    severity: doc.severity || (doc.type === "safe" ? "Safe" : "Medium"),
    position: Array.isArray(doc.position) && doc.position.length === 2 ? doc.position : null,
    reportedAt: doc.reportedAt || doc.createdAt || new Date().toISOString(),
  };
}

// Add Report
router.post("/add", async (req, res) => {
  try {
    const { location, description, severity, type, category, position } = req.body;

    if (!description || !description.trim()) {
      return res.status(400).json({ message: "Report description is required." });
    }

    const resolvedType = type === "safe" ? "safe" : "unsafe";
    const resolvedSeverity = severity || (resolvedType === "safe" ? "Safe" : "Medium");
    const validPosition =
      Array.isArray(position) && position.length === 2 && !Number.isNaN(Number(position[0])) && !Number.isNaN(Number(position[1]))
        ? [Number(position[0]), Number(position[1])]
        : undefined;

    if (isDbConnected()) {
      const created = await Report.create({
        type: resolvedType,
        category: (category || (resolvedType === "safe" ? "Safe Zone" : "Unsafe Area")).trim(),
        location: (location || "Pinned Map Location").trim(),
        description: description.trim(),
        severity: resolvedSeverity,
        position: validPosition,
        reportedAt: new Date(),
      });

      const report = normalizeReport(created);
      return res.status(201).json({
        message: "Report Submitted Successfully",
        report,
      });
    }

    const report = {
      id: Date.now(),
      type: resolvedType,
      category: (category || (resolvedType === "safe" ? "Safe Zone" : "Unsafe Area")).trim(),
      location: (location || "Pinned Map Location").trim(),
      description: description.trim(),
      severity: resolvedSeverity,
      position: validPosition || null,
      reportedAt: new Date().toISOString(),
    };

    memoryReports.unshift(report);

    return res.status(201).json({
      message: "Report Submitted Successfully",
      report,
    });
  } catch (error) {
    console.error("Add report error:", error);
    return res.status(500).json({ message: "Failed to submit report." });
  }
});

// View All Reports
router.get("/", async (req, res) => {
  try {
    if (isDbConnected()) {
      const reports = await Report.find().sort({ reportedAt: -1 }).lean();
      return res.json(reports.map(normalizeReport));
    }

    return res.json(memoryReports);
  } catch (error) {
    console.error("Fetch reports error:", error);
    return res.status(500).json({ message: "Failed to fetch reports." });
  }
});

module.exports = router;
