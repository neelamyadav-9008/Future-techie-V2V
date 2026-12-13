const express = require("express");

const router = express.Router();

// Legacy route metadata endpoint preserved for compatibility
router.post("/", (req, res) => {
  const { source, destination } = req.body;

  res.json({
    success: true,
    source: source || "",
    destination: destination || "",
    message: "Live routing is computed via OpenStreetMap and OSRM on the client.",
  });
});

module.exports = router;
