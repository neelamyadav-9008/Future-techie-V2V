const mongoose = require("mongoose");

const isProduction = () => process.env.NODE_ENV === "production";

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    if (isProduction()) {
      throw new Error("MONGO_URI is required in production.");
    }
    console.warn("MONGO_URI not set; using local development in-memory storage.");
    return false;
  }

  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log("MongoDB Connected Successfully");
    return true;
  } catch (error) {
    if (isProduction()) {
      console.error("MongoDB Connection Failed in production:", error.message);
      throw error;
    }
    console.warn("MongoDB Connection Failed, using local development in-memory storage:", error.message);
    return false;
  }
};

const isDbConnected = () => mongoose.connection.readyState === 1;

module.exports = { connectDB, isDbConnected, isProduction };
