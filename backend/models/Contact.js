const mongoose = require("mongoose");

const contactSchema = new mongoose.Schema(
  {
    userId: { type: String, default: "guest" },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    relation: { type: String, default: "Trusted contact", trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Contact || mongoose.model("Contact", contactSchema);
