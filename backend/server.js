const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { connectDB, isDbConnected, isProduction } = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const contactRoutes = require("./routes/contactRoutes");
const reportRoutes = require("./routes/reportRoutes");
const sosRoutes = require("./routes/sosRoutes");
const safeRouteRoutes = require("./routes/safeRouteRoutes");

const app = express();

const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map((origin) => origin.trim()).filter(Boolean)
  : null;

app.use(
  cors({
    origin: allowedOrigins && allowedOrigins.length > 0 ? allowedOrigins : "*",
    credentials: Boolean(allowedOrigins && allowedOrigins.length > 0),
  })
);
app.use(express.json());

// Ensure MongoDB connection is initialized (supports both Render and serverless runtimes)
app.use("/api", async (req, res, next) => {
  if (!isDbConnected() && process.env.MONGO_URI) {
    try {
      await connectDB();
    } catch {
      // Handled below based on environment
    }
  }

  if (req.path === "/health") {
    return next();
  }
  if (isProduction() && !isDbConnected()) {
    return res.status(503).json({
      message: "Database unavailable. Check MongoDB Atlas connection.",
    });
  }
  return next();
});

app.use("/api/auth", authRoutes);
app.use("/api/contacts", contactRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/sos", sosRoutes);
app.use("/api/safe-routes", safeRouteRoutes);

app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    service: "sheshield-backend",
    environment: process.env.NODE_ENV || "development",
    dbConnected: isDbConnected(),
    timestamp: new Date().toISOString(),
  });
});

app.get("/", (req, res) => {
  res.send("SheShield Backend is Running...");
});

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  connectDB()
    .then(() => {
      app.listen(PORT, "0.0.0.0", () => {
        console.log(`Server running on port ${PORT}`);
      });
    })
    .catch((err) => {
      console.error("Fatal startup error:", err.message);
      process.exit(1);
    });
}

module.exports = app;
