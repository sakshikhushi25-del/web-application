
import mongoose from "mongoose";
import User from "../models/User.js";
import Medicine from "../models/Medicine.js";
import DoseHistory from "../models/DoseHistory.js";

let connectionPromise;

export default async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("MONGODB_URI is not configured.");
  }

  if (mongoose.connection.readyState === 1) {
    return;
  }

  if (!connectionPromise) {
    connectionPromise = mongoose.connect(uri)
      .then(async () => {
        await Promise.all([
          User.init(),
          Medicine.init(),
          DoseHistory.init()
        ]);

        console.log(`MongoDB connected: ${mongoose.connection.host}`);
      })
      .catch((error) => {
        connectionPromise = null;
        throw error;
      });
  }

  await connectionPromise;
}
