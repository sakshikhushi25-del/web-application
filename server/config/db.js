import mongoose from "mongoose";
import User from "../models/User.js";
import Medicine from "../models/Medicine.js";
import DoseHistory from "../models/DoseHistory.js";

export default async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not configured.");
  await mongoose.connect(uri);
  await Promise.all([User.init(), Medicine.init(), DoseHistory.init()]);
  console.log(`MongoDB connected: ${mongoose.connection.host}`);
}
