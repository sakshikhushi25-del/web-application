import User from "../models/User.js";
import { validDate } from "../services/scheduleService.js";

export async function updateProfile(req, res) {
  const { name, phone, dateOfBirth } = req.body;
  if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 80) return res.status(400).json({ message: "Name must be between 2 and 80 characters." });
  if (phone !== undefined && (typeof phone !== "string" || phone.length > 30)) return res.status(400).json({ message: "Phone number must be at most 30 characters." });
  let dob = null;
  if (dateOfBirth) {
    if (!validDate(dateOfBirth) || dateOfBirth > new Date().toISOString().slice(0, 10)) return res.status(400).json({ message: "Enter a valid date of birth." });
    dob = new Date(`${dateOfBirth}T00:00:00.000Z`);
  }
  const user = await User.findByIdAndUpdate(req.user._id, { $set: { name: name.trim(), phone: phone?.trim() || "", dateOfBirth: dob } }, { new: true, runValidators: true }).select("name email phone dateOfBirth");
  res.json({ user });
}
