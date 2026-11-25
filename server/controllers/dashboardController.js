import Medicine from "../models/Medicine.js";
import DoseHistory from "../models/DoseHistory.js";
import { ensureDosesForDate, validDate } from "../services/scheduleService.js";

export async function dashboard(req, res) {
  const date = req.query.date || new Date().toISOString().slice(0, 10);
  if (!validDate(date)) return res.status(400).json({ message: "Date must use YYYY-MM-DD." });
  const medicines = await Medicine.find({ user: req.user._id }).sort({ name: 1 });
  await ensureDosesForDate(req.user._id, medicines, date);
  const doses = await DoseHistory.find({ user: req.user._id, scheduledDate: date }).sort({ scheduledTime: 1 }).lean();
  const counts = doses.reduce((result, dose) => {
    result[dose.status] += 1;
    return result;
  }, { pending: 0, taken: 0, missed: 0 });
  const upcoming = doses.filter((dose) => dose.status === "pending").slice(0, 4);
  res.json({ summary: { totalMedicines: medicines.length, totalDoses: doses.length, ...counts }, upcoming, medicines: medicines.slice(0, 4) });
}
