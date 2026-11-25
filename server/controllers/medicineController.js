import Medicine from "../models/Medicine.js";
import DoseHistory from "../models/DoseHistory.js";
import { validDate } from "../services/scheduleService.js";

const fields = ["name", "dosage", "frequency", "reminderTimes", "startDate", "endDate", "instructions"];

function validateMedicine(body) {
  if (typeof body.name !== "string" || !body.name.trim() || body.name.trim().length > 100) return "Medicine name is required and must be at most 100 characters.";
  if (typeof body.dosage !== "string" || !body.dosage.trim() || body.dosage.trim().length > 60) return "Dosage is required and must be at most 60 characters.";
  if (!["Daily", "Every other day", "Weekly"].includes(body.frequency)) return "Choose a valid frequency.";
  if (!Array.isArray(body.reminderTimes) || !body.reminderTimes.length || body.reminderTimes.length > 8 || body.reminderTimes.some((time) => typeof time !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time))) return "Add between 1 and 8 valid reminder times.";
  if (new Set(body.reminderTimes).size !== body.reminderTimes.length) return "Reminder times must be unique.";
  if (!validDate(body.startDate)) return "Enter a valid start date.";
  if (body.endDate && (!validDate(body.endDate) || body.endDate < body.startDate)) return "End date must be on or after the start date.";
  if (typeof (body.instructions || "") !== "string" || (body.instructions || "").length > 500) return "Instructions must be at most 500 characters.";
  return null;
}

function payload(body) {
  return Object.fromEntries(fields.filter((key) => key in body).map((key) => [key, body[key]]));
}

export async function listMedicines(req, res) {
  const medicines = await Medicine.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ medicines });
}

export async function getMedicine(req, res) {
  const medicine = await Medicine.findOne({ _id: req.params.id, user: req.user._id });
  if (!medicine) return res.status(404).json({ message: "Medicine not found." });
  res.json({ medicine });
}

export async function createMedicine(req, res) {
  const error = validateMedicine(req.body);
  if (error) return res.status(400).json({ message: error });
  const medicine = await Medicine.create({ ...payload(req.body), user: req.user._id });
  res.status(201).json({ medicine });
}

export async function updateMedicine(req, res) {
  const error = validateMedicine(req.body);
  if (error) return res.status(400).json({ message: error });
  const medicine = await Medicine.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { $set: payload(req.body) },
    { new: true, runValidators: true },
  );
  if (!medicine) return res.status(404).json({ message: "Medicine not found." });
  await DoseHistory.deleteMany({ medicine: medicine._id, user: req.user._id, status: "pending", scheduledDate: { $gte: new Date().toISOString().slice(0, 10) } });
  res.json({ medicine });
}

export async function deleteMedicine(req, res) {
  const medicine = await Medicine.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!medicine) return res.status(404).json({ message: "Medicine not found." });
  await DoseHistory.deleteMany({ medicine: medicine._id, user: req.user._id, status: "pending", scheduledDate: { $gte: new Date().toISOString().slice(0, 10) } });
  res.json({ message: "Medicine deleted." });
}
