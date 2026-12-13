const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { isDbConnected } = require("../config/db");
const User = require("../models/User");

const router = express.Router();

// Fallback in-memory storage when MongoDB is unavailable
let memoryUsers = [];

const JWT_SECRET = process.env.JWT_SECRET || "sheshield_dev_secret";

function issueToken(user) {
  return jwt.sign(
    { id: String(user.id), email: user.email, name: user.name },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
}

// Register
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email, and password are required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const trimmedName = name.trim();

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters long.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    if (isDbConnected()) {
      const existingUser = await User.findOne({ email: normalizedEmail });
      if (existingUser) {
        return res.status(409).json({
          message: "This email is already registered. Please log in.",
        });
      }

      const created = await User.create({
        name: trimmedName,
        email: normalizedEmail,
        passwordHash,
      });

      const userDto = {
        id: String(created._id),
        name: created.name,
        email: created.email,
      };

      return res.status(201).json({
        message: "User registered successfully.",
        token: issueToken(userDto),
        user: userDto,
      });
    }

    const existingUser = memoryUsers.find((u) => u.email === normalizedEmail);
    if (existingUser) {
      return res.status(409).json({
        message: "This email is already registered. Please log in.",
      });
    }

    const user = {
      id: Date.now(),
      name: trimmedName,
      email: normalizedEmail,
      passwordHash,
    };
    memoryUsers.push(user);

    const userDto = { id: user.id, name: user.name, email: user.email };
    return res.status(201).json({
      message: "User registered successfully.",
      token: issueToken(userDto),
      user: userDto,
    });
  } catch (error) {
    console.error("Register error:", error);
    return res.status(500).json({ message: "Registration failed. Please try again." });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (isDbConnected()) {
      const user = await User.findOne({ email: normalizedEmail });
      if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
        return res.status(401).json({
          message: "Invalid email or password. Please register first.",
        });
      }

      const userDto = {
        id: String(user._id),
        name: user.name,
        email: user.email,
      };

      return res.json({
        message: "Login successful.",
        token: issueToken(userDto),
        user: userDto,
      });
    }

    const user = memoryUsers.find((u) => u.email === normalizedEmail);
    const valid = user && (user.passwordHash ? await bcrypt.compare(password, user.passwordHash) : user.password === password);

    if (!valid) {
      return res.status(401).json({
        message: "Invalid email or password. Please register first.",
      });
    }

    const userDto = { id: user.id, name: user.name, email: user.email };
    return res.json({
      message: "Login successful.",
      token: issueToken(userDto),
      user: userDto,
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ message: "Login failed. Please try again." });
  }
});

// Profile
router.get("/profile", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      try {
        const decoded = jwt.verify(authHeader.slice(7), JWT_SECRET);
        return res.json({
          user: { id: decoded.id, name: decoded.name, email: decoded.email },
        });
      } catch {
        return res.status(401).json({ message: "Invalid or expired token." });
      }
    }

    if (isDbConnected()) {
      const users = await User.find({}, { name: 1, email: 1 }).lean();
      return res.json(users.map((u) => ({ id: String(u._id), name: u.name, email: u.email })));
    }

    return res.json(memoryUsers.map(({ id, name, email }) => ({ id, name, email })));
  } catch (error) {
    console.error("Profile error:", error);
    return res.status(500).json({ message: "Could not load profile." });
  }
});

module.exports = router;
