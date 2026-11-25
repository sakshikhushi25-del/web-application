import DoseHistory from "../models/DoseHistory.js";
import Medicine from "../models/Medicine.js";
import { ensureDosesForDate, validDate } from "../services/scheduleService.js";

function dateParam(req) {
  return req.query.date || new Date().toISOString().slice(0, 10);
}

async function syncDate(userId, date) {
  const medicines = await Medicine.find({ user: userId });
  await ensureDosesForDate(userId, medicines, date);
}

export async function todayDoses(req, res) {
  const date = dateParam(req);
  if (!validDate(date)) return res.status(400).json({ message: "Date must use YYYY-MM-DD." });
  await syncDate(req.user._id, date);
  const doses = await DoseHistory.find({ user: req.user._id, scheduledDate: date }).sort({ scheduledTime: 1 }).lean();
  res.json({ doses });
}

export async function doseHistory(req, res) {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 30));
  const date = req.query.date;
  if (date && !validDate(date)) return res.status(400).json({ message: "Date must use YYYY-MM-DD." });
  if (date && date > new Date().toISOString().slice(0, 10)) return res.status(400).json({ message: "History date cannot be in the future." });
  const filter = { user: req.user._id };
  if (date) {
    filter.scheduledDate = date;
    await syncDate(req.user._id, date);
  }
  const [doses, total] = await Promise.all([
    DoseHistory.find(filter).sort({ scheduledDate: -1, scheduledTime: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    DoseHistory.countDocuments(filter),
  ]);
  res.json({ doses, page, pages: Math.ceil(total / limit), total });
}

export async function updateDoseStatus(req, res) {
  const { status } = req.body;
  if (!["taken", "missed"].includes(status)) return res.status(400).json({ message: "Dose status must be taken or missed." });
  const dose = await DoseHistory.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { $set: { status, takenAt: status === "taken" ? new Date() : null } },
    { new: true, runValidators: true },
  );
  if (!dose) return res.status(404).json({ message: "Dose record not found." });
  res.json({ dose });
}
