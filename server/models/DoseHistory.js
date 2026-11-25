import mongoose from "mongoose";

const doseHistorySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  medicine: { type: mongoose.Schema.Types.ObjectId, ref: "Medicine", required: true },
  medicineName: { type: String, required: true },
  dosage: { type: String, required: true },
  instructions: { type: String, default: "" },
  scheduledDate: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  scheduledTime: { type: String, required: true, match: /^\d{2}:\d{2}$/ },
  status: { type: String, enum: ["pending", "taken", "missed"], default: "pending" },
  takenAt: { type: Date, default: null },
}, { timestamps: true });

doseHistorySchema.index({ medicine: 1, scheduledDate: 1, scheduledTime: 1 }, { unique: true });
doseHistorySchema.index({ user: 1, scheduledDate: -1 });
export default mongoose.model("DoseHistory", doseHistorySchema);
