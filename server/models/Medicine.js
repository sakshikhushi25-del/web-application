import mongoose from "mongoose";

const medicineSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  dosage: { type: String, required: true, trim: true, maxlength: 60 },
  frequency: { type: String, enum: ["Daily", "Every other day", "Weekly"], default: "Daily" },
  reminderTimes: { type: [String], required: true, validate: [(times) => times.length > 0 && times.length <= 8, "Add between 1 and 8 reminder times."] },
  startDate: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  endDate: { type: String, default: "", match: [/^$|^\d{4}-\d{2}-\d{2}$/, "End date must use YYYY-MM-DD."] },
  instructions: { type: String, trim: true, maxlength: 500, default: "" },
}, { timestamps: true });

medicineSchema.index({ user: 1, name: 1 });
export default mongoose.model("Medicine", medicineSchema);
