const express = require("express");
const { isDbConnected } = require("../config/db");
const Contact = require("../models/Contact");

const router = express.Router();

// Fallback in-memory storage when MongoDB is unavailable
let memoryContacts = [];

function normalizeContact(doc) {
  return {
    id: doc._id ? String(doc._id) : doc.id,
    name: doc.name,
    phone: doc.phone,
    relation: doc.relation || doc.relationship || "Trusted contact",
    relationship: doc.relation || doc.relationship || "Trusted contact",
  };
}

// Add Contact
router.post("/add", async (req, res) => {
  try {
    const { name, phone, relation, relationship, userId } = req.body;

    if (!name || !phone) {
      return res.status(400).json({ message: "Contact name and phone are required." });
    }

    const rel = (relation || relationship || "Trusted contact").trim();

    if (isDbConnected()) {
      const created = await Contact.create({
        userId: userId || "guest",
        name: name.trim(),
        phone: phone.trim(),
        relation: rel,
      });

      const contact = normalizeContact(created);
      return res.status(201).json({
        message: "Contact Added Successfully",
        contact,
      });
    }

    const contact = {
      id: Date.now(),
      name: name.trim(),
      phone: phone.trim(),
      relation: rel,
      relationship: rel,
    };

    memoryContacts.push(contact);

    return res.status(201).json({
      message: "Contact Added Successfully",
      contact,
    });
  } catch (error) {
    console.error("Add contact error:", error);
    return res.status(500).json({ message: "Failed to add contact." });
  }
});

// View All Contacts
router.get("/", async (req, res) => {
  try {
    if (isDbConnected()) {
      const contacts = await Contact.find().sort({ createdAt: -1 }).lean();
      return res.json(contacts.map(normalizeContact));
    }

    return res.json(memoryContacts);
  } catch (error) {
    console.error("Fetch contacts error:", error);
    return res.status(500).json({ message: "Failed to fetch contacts." });
  }
});

// Delete Contact
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (isDbConnected()) {
      await Contact.findByIdAndDelete(id).catch(() => null);
      return res.json({ message: "Contact Deleted Successfully" });
    }

    memoryContacts = memoryContacts.filter((contact) => String(contact.id) !== String(id));
    return res.json({ message: "Contact Deleted Successfully" });
  } catch (error) {
    console.error("Delete contact error:", error);
    return res.status(500).json({ message: "Failed to delete contact." });
  }
});

module.exports = router;
