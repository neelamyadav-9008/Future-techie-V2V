const mongoose = require("mongoose");

const isProduction = () => process.env.NODE_ENV === "production";
const isDbConnected = () => mongoose.connection.readyState === 1;

let connectionPromise = null;

const connectDB = async () => {
  if (isDbConnected()) {
    return true;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  if (!process.env.MONGO_URI) {
    if (isProduction()) {
      throw new Error("MONGO_URI is required in production.");
    }
    console.warn("MONGO_URI not set; using local development in-memory storage.");
    return false;
  }

  connectionPromise = mongoose
    .connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
    })
    .then(() => {
      console.log("MongoDB Connected Successfully");
      return true;
    })
    .catch((error) => {
      connectionPromise = null;
      if (isProduction()) {
        console.error("MongoDB Connection Failed in production:", error.message);
        throw error;
      }
      console.warn(
        "MongoDB Connection Failed, using local development in-memory storage:",
        error.message
      );
      return false;
    });

  return connectionPromise;
};

module.exports = { connectDB, isDbConnected, isProduction };
